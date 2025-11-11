import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Field, FieldType } from '../../../models/field.model';
import { FieldService } from '../../../services/field.service';

@Component({
  selector: 'app-field-form',
  templateUrl: './field-form.component.html',
  styleUrls: ['./field-form.component.scss']
})
export class FieldFormComponent implements OnInit {
  fieldForm: FormGroup;
  isEditMode = false;
  fieldId: string | null = null;
  availableFieldTypes: FieldType[];
  FieldType = FieldType;

  constructor(
    private fb: FormBuilder,
    private fieldService: FieldService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.availableFieldTypes = this.fieldService.getAllFieldTypes();
    this.fieldForm = this.createForm();
  }

  ngOnInit(): void {
    this.fieldId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.fieldId;

    if (this.isEditMode && this.fieldId) {
      this.loadField(this.fieldId);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      type: [FieldType.TEXT, Validators.required],
      required: [false],
      defaultValue: [''],
      description: ['']
    });
  }

  private loadField(id: string): void {
    this.fieldService.getFieldById(id).subscribe(field => {
      if (field) {
        this.fieldForm.patchValue({
          name: field.name,
          type: field.type,
          required: field.required,
          defaultValue: field.defaultValue,
          description: field.description
        });
      }
    });
  }

  onSubmit(): void {
    if (this.fieldForm.valid) {
      const formValue = this.fieldForm.value;
      
      if (this.isEditMode && this.fieldId) {
        this.fieldService.updateField(this.fieldId, formValue);
      } else {
        this.fieldService.createField(
          formValue.name,
          formValue.type,
          formValue.required,
          formValue.defaultValue,
          formValue.description
        );
      }
      
      this.router.navigate(['/fields']);
    }
  }

  cancel(): void {
    this.router.navigate(['/fields']);
  }
}
