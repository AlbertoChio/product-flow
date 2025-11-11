import { v4 as uuidv4 } from 'uuid';

export interface Step {
  id: string;
  name: string;
  description?: string;
  order: number;
  fieldIds: string[]; // Many-to-many relationship with fields
  createdAt: Date;
  updatedAt: Date;
}

export class StepImpl implements Step {
  id: string;
  name: string;
  description?: string;
  order: number;
  fieldIds: string[];
  createdAt: Date;
  updatedAt: Date;

  constructor(
    name: string,
    order: number,
    description?: string,
    fieldIds: string[] = [],
    id?: string
  ) {
    this.id = id || uuidv4();
    this.name = name;
    this.description = description;
    this.order = order;
    this.fieldIds = fieldIds;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  addField(fieldId: string): void {
    if (!this.fieldIds.includes(fieldId)) {
      this.fieldIds.push(fieldId);
      this.updatedAt = new Date();
    }
  }

  removeField(fieldId: string): void {
    const index = this.fieldIds.indexOf(fieldId);
    if (index > -1) {
      this.fieldIds.splice(index, 1);
      this.updatedAt = new Date();
    }
  }

  update(updates: Partial<Omit<Step, 'id' | 'createdAt'>>): void {
    Object.assign(this, updates);
    this.updatedAt = new Date();
  }
}