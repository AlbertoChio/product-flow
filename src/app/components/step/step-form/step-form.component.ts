import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { Step } from '../../../models/step.model';
import { Field } from '../../../models/field.model';
import { StepService } from '../../../services/step.service';
import { FieldService } from '../../../services/field.service';

@Component({
  selector: 'app-step-form',
  templateUrl: './step-form.component.html',
  styleUrls: ['./step-form.component.scss']
})
export class StepFormComponent implements OnInit {
  stepForm: FormGroup;
  isEditMode = false;
  stepId: string | null = null;
  fields$: Observable<Field[]>;

  constructor(
    private fb: FormBuilder,
    private stepService: StepService,
    private fieldService: FieldService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.fields$ = this.fieldService.getFields();
    this.stepForm = this.createForm();
  }

  ngOnInit(): void {
    this.stepId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.stepId;

    if (this.isEditMode && this.stepId) {
      this.loadStep(this.stepId);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: [''],
      order: [1, [Validators.required, Validators.min(1)]],
      fieldIds: [[]]
    });
  }

  private loadStep(id: string): void {
    this.stepService.getStepById(id).subscribe(step => {
      if (step) {
        this.stepForm.patchValue({
          name: step.name,
          description: step.description,
          order: step.order,
          fieldIds: step.fieldIds
        });
      }
    });
  }

  onSubmit(): void {
    if (this.stepForm.valid) {
      const formValue = this.stepForm.value;
      
      if (this.isEditMode && this.stepId) {
        this.stepService.updateStep(this.stepId, formValue);
      } else {
        this.stepService.createStep(
          formValue.name,
          formValue.order,
          formValue.description,
          formValue.fieldIds
        );
      }
      
      this.router.navigate(['/steps']);
    }
  }

  onFieldChange(fieldId: string, isChecked: boolean): void {
    const fieldIds = this.stepForm.get('fieldIds')?.value || [];
    
    if (isChecked) {
      if (!fieldIds.includes(fieldId)) {
        fieldIds.push(fieldId);
      }
    } else {
      const index = fieldIds.indexOf(fieldId);
      if (index > -1) {
        fieldIds.splice(index, 1);
      }
    }
    
    this.stepForm.patchValue({ fieldIds });
  }

  isFieldSelected(fieldId: string): boolean {
    const fieldIds = this.stepForm.get('fieldIds')?.value || [];
    return fieldIds.includes(fieldId);
  }

  cancel(): void {
    this.router.navigate(['/steps']);
  }
}
