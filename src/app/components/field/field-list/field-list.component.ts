import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Field } from '../../../models/field.model';
import { FieldService } from '../../../services/field.service';

@Component({
  selector: 'app-field-list',
  templateUrl: './field-list.component.html',
  styleUrls: ['./field-list.component.scss']
})
export class FieldListComponent implements OnInit {
  fields$: Observable<Field[]>;

  constructor(private fieldService: FieldService) {
    this.fields$ = this.fieldService.getFields();
  }

  ngOnInit(): void {
  }

  deleteField(id: string): void {
    if (confirm('Are you sure you want to delete this field?')) {
      this.fieldService.deleteField(id);
    }
  }
}
