import { v4 as uuidv4 } from 'uuid';

export interface Field {
  id: string;
  name: string;
  type: FieldType;
  required: boolean;
  defaultValue?: any;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum FieldType {
  TEXT = 'text',
  NUMBER = 'number',
  EMAIL = 'email',
  DATE = 'date',
  BOOLEAN = 'boolean',
  SELECT = 'select',
  TEXTAREA = 'textarea'
}

export class FieldImpl implements Field {
  id: string;
  name: string;
  type: FieldType;
  required: boolean;
  defaultValue?: any;
  description?: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(
    name: string,
    type: FieldType,
    required: boolean = false,
    defaultValue?: any,
    description?: string,
    id?: string
  ) {
    this.id = id || uuidv4();
    this.name = name;
    this.type = type;
    this.required = required;
    this.defaultValue = defaultValue;
    this.description = description;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  update(updates: Partial<Omit<Field, 'id' | 'createdAt'>>): void {
    Object.assign(this, updates);
    this.updatedAt = new Date();
  }
}