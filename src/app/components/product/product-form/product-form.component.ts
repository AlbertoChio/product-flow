import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, combineLatest } from 'rxjs';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Product, ProductStatus } from '../../../models/product.model';
import { Step, StepImpl } from '../../../models/step.model';
import { Field, FieldImpl, FieldType } from '../../../models/field.model';
import { ProductService } from '../../../services/product.service';
import { StepService } from '../../../services/step.service';
import { FieldService } from '../../../services/field.service';

@Component({
  selector: 'app-product-form',
  templateUrl: './product-form.component.html',
  styleUrls: ['./product-form.component.scss']
})
export class ProductFormComponent implements OnInit {
  productForm: FormGroup;
  isEditMode = false;
  productId: string | null = null;
  ProductStatus = ProductStatus;
  FieldType = FieldType;
  availableStatuses: ProductStatus[];
  availableFieldTypes: FieldType[];
  
  // Working arrays for drag and drop
  productSteps: Step[] = [];
  availableSteps: Step[] = [];
  availableFields: Field[] = [];
  
  // UI state
  showNewStepForm = false;
  showNewFieldForm = false;
  selectedStepForFields: string | null = null;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private stepService: StepService,
    private fieldService: FieldService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.availableStatuses = this.productService.getAllProductStatuses();
    this.availableFieldTypes = this.fieldService.getAllFieldTypes();
    this.productForm = this.createForm();
  }

  ngOnInit(): void {
    this.productId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.productId;

    this.loadAvailableData();

    if (this.isEditMode && this.productId) {
      this.loadProduct(this.productId);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: [''],
      status: [ProductStatus.DRAFT, Validators.required],
      newStep: this.fb.group({
        name: [''],
        description: ['']
      }),
      newField: this.fb.group({
        name: [''],
        type: [FieldType.TEXT],
        required: [false],
        defaultValue: [''],
        description: ['']
      })
    });
  }

  private loadAvailableData(): void {
    this.stepService.getSteps().subscribe(steps => {
      this.availableSteps = [...steps];
    });

    this.fieldService.getFields().subscribe(fields => {
      this.availableFields = [...fields];
    });
  }

  private loadProduct(id: string): void {
    this.productService.getProductById(id).subscribe(product => {
      if (product) {
        this.productForm.patchValue({
          name: product.name,
          description: product.description,
          status: product.status
        });

        // Load product steps
        this.stepService.getStepsByIds(product.stepIds).subscribe(steps => {
          this.productSteps = [...steps].sort((a, b) => a.order - b.order);
          this.updateAvailableSteps();
        });
      }
    });
  }

  private updateAvailableSteps(): void {
    const productStepIds = this.productSteps.map(s => s.id);
    this.stepService.getSteps().subscribe(allSteps => {
      this.availableSteps = allSteps.filter(step => !productStepIds.includes(step.id));
    });
  }

  // Drag and Drop Methods
  dropStep(event: CdkDragDrop<Step[]>): void {
    if (event.previousContainer === event.container) {
      // Reorder within product steps
      moveItemInArray(this.productSteps, event.previousIndex, event.currentIndex);
      this.updateStepOrders();
    } else {
      // Move from available to product steps
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
      this.updateStepOrders();
    }
  }

  dropAvailableStep(event: CdkDragDrop<Step[]>): void {
    if (event.previousContainer !== event.container) {
      // Move from product steps to available
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
      this.updateStepOrders();
    }
  }

  dropField(event: CdkDragDrop<Field[]>, stepId: string): void {
    const step = this.productSteps.find(s => s.id === stepId);
    if (!step) return;

    if (event.previousContainer === event.container) {
      // Reorder within step fields - work directly with fieldIds array
      moveItemInArray(step.fieldIds, event.previousIndex, event.currentIndex);
    } else {
      // Add field to step from available fields
      const draggedField = event.item.data as Field;
      if (draggedField && !step.fieldIds.includes(draggedField.id)) {
        step.fieldIds.splice(event.currentIndex, 0, draggedField.id);
      }
    }
  }

  dropAvailableField(event: CdkDragDrop<Field[]>): void {
    if (event.previousContainer !== event.container) {
      // Remove field from step when dropped back to available
      const draggedField = event.item.data as Field;
      if (draggedField) {
        // Find which step contains this field and remove it
        this.productSteps.forEach(step => {
          const fieldIndex = step.fieldIds.indexOf(draggedField.id);
          if (fieldIndex > -1) {
            step.fieldIds.splice(fieldIndex, 1);
          }
        });
      }
    }
  }

  getStepFieldConnections(): string[] {
    return this.productSteps.map(step => `step-fields-${step.id}`);
  }

  removeFieldFromStep(stepId: string, fieldId: string): void {
    const step = this.productSteps.find(s => s.id === stepId);
    if (step) {
      const index = step.fieldIds.indexOf(fieldId);
      if (index > -1) {
        step.fieldIds.splice(index, 1);
      }
    }
  }

  private updateStepOrders(): void {
    this.productSteps.forEach((step, index) => {
      step.order = index + 1;
    });
  }

  // Step Management
  toggleNewStepForm(): void {
    this.showNewStepForm = !this.showNewStepForm;
    if (!this.showNewStepForm) {
      this.productForm.get('newStep')?.reset();
    }
  }

  createNewStep(): void {
    const newStepForm = this.productForm.get('newStep');
    if (newStepForm?.valid && newStepForm.get('name')?.value) {
      const newStep = new StepImpl(
        newStepForm.get('name')?.value,
        this.productSteps.length + 1,
        newStepForm.get('description')?.value || ''
      );
      
      this.productSteps.push(newStep);
      this.stepService.createStep(newStep.name, newStep.order, newStep.description, newStep.fieldIds);
      
      newStepForm.reset();
      this.showNewStepForm = false;
    }
  }

  // Field Management
  toggleNewFieldForm(): void {
    this.showNewFieldForm = !this.showNewFieldForm;
    if (!this.showNewFieldForm) {
      this.productForm.get('newField')?.reset();
    }
  }

  createNewField(): void {
    const newFieldForm = this.productForm.get('newField');
    if (newFieldForm?.valid && newFieldForm.get('name')?.value) {
      const newField = new FieldImpl(
        newFieldForm.get('name')?.value,
        newFieldForm.get('type')?.value,
        newFieldForm.get('required')?.value,
        newFieldForm.get('defaultValue')?.value,
        newFieldForm.get('description')?.value
      );
      
      this.availableFields.push(newField);
      this.fieldService.createField(
        newField.name,
        newField.type,
        newField.required,
        newField.defaultValue,
        newField.description
      );
      
      newFieldForm.reset({ type: FieldType.TEXT, required: false });
      this.showNewFieldForm = false;
    }
  }

  getFieldsForStep(stepId: string): Field[] {
    const step = this.productSteps.find(s => s.id === stepId);
    if (!step) return [];
    
    // Map fieldIds to actual fields in order
    return step.fieldIds
      .map(fieldId => this.availableFields.find(f => f.id === fieldId))
      .filter(field => field !== undefined) as Field[];
  }

  toggleFieldsForStep(stepId: string): void {
    this.selectedStepForFields = this.selectedStepForFields === stepId ? null : stepId;
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      const formValue = this.productForm.value;
      const stepIds = this.productSteps.map(step => step.id);
      
      // Update steps with new orders and field associations
      this.productSteps.forEach(step => {
        this.stepService.updateStep(step.id, {
          order: step.order,
          fieldIds: step.fieldIds
        });
      });
      
      if (this.isEditMode && this.productId) {
        this.productService.updateProduct(this.productId, {
          name: formValue.name,
          description: formValue.description,
          status: formValue.status,
          stepIds: stepIds
        });
      } else {
        this.productService.createProduct(
          formValue.name,
          formValue.description,
          stepIds,
          formValue.status
        );
      }
      
      this.router.navigate(['/products']);
    }
  }

  cancel(): void {
    this.router.navigate(['/products']);
  }
}
