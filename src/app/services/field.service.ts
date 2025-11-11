import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Field, FieldImpl, FieldType } from '../models/field.model';

@Injectable({
  providedIn: 'root'
})
export class FieldService {
  private fieldsSubject = new BehaviorSubject<Field[]>([]);
  public fields$ = this.fieldsSubject.asObservable();

  constructor() {
    // Initialize with some sample data
    this.initializeSampleData();
  }

  private initializeSampleData(): void {
    const sampleFields = [
      new FieldImpl('Name', FieldType.TEXT, true, '', 'Product name field'),
      new FieldImpl('Price', FieldType.NUMBER, true, 0, 'Product price field'),
      new FieldImpl('Description', FieldType.TEXTAREA, false, '', 'Product description field'),
      new FieldImpl('Active', FieldType.BOOLEAN, false, false, 'Product active status')
    ];
    this.fieldsSubject.next(sampleFields);
  }

  getFields(): Observable<Field[]> {
    return this.fields$;
  }

  getFieldById(id: string): Observable<Field | undefined> {
    return new Observable(observer => {
      const fields = this.fieldsSubject.value;
      const field = fields.find(f => f.id === id);
      observer.next(field);
      observer.complete();
    });
  }

  getFieldsByIds(ids: string[]): Observable<Field[]> {
    return new Observable(observer => {
      const fields = this.fieldsSubject.value;
      const filteredFields = fields.filter(f => ids.includes(f.id));
      observer.next(filteredFields);
      observer.complete();
    });
  }

  createField(
    name: string,
    type: FieldType,
    required: boolean = false,
    defaultValue?: any,
    description?: string
  ): Field {
    const newField = new FieldImpl(name, type, required, defaultValue, description);
    const currentFields = this.fieldsSubject.value;
    this.fieldsSubject.next([...currentFields, newField]);
    return newField;
  }

  updateField(id: string, updates: Partial<Omit<Field, 'id' | 'createdAt'>>): boolean {
    const currentFields = this.fieldsSubject.value;
    const fieldIndex = currentFields.findIndex(f => f.id === id);
    
    if (fieldIndex === -1) {
      return false;
    }

    const field = currentFields[fieldIndex];
    if (field instanceof FieldImpl) {
      field.update(updates);
    } else {
      Object.assign(field, updates, { updatedAt: new Date() });
    }
    
    this.fieldsSubject.next([...currentFields]);
    return true;
  }

  deleteField(id: string): boolean {
    const currentFields = this.fieldsSubject.value;
    const fieldIndex = currentFields.findIndex(f => f.id === id);
    
    if (fieldIndex === -1) {
      return false;
    }

    currentFields.splice(fieldIndex, 1);
    this.fieldsSubject.next([...currentFields]);
    return true;
  }

  getAllFieldTypes(): FieldType[] {
    return Object.values(FieldType);
  }
}