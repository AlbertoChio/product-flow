import { v4 as uuidv4 } from 'uuid';

export interface Product {
  id: string;
  name: string;
  description?: string;
  stepIds: string[]; // Many-to-many relationship with steps
  status: ProductStatus;
  createdAt: Date;
  updatedAt: Date;
}

export enum ProductStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  ARCHIVED = 'archived'
}

export class ProductImpl implements Product {
  id: string;
  name: string;
  description?: string;
  stepIds: string[];
  status: ProductStatus;
  createdAt: Date;
  updatedAt: Date;

  constructor(
    name: string,
    description?: string,
    stepIds: string[] = [],
    status: ProductStatus = ProductStatus.DRAFT,
    id?: string
  ) {
    this.id = id || uuidv4();
    this.name = name;
    this.description = description;
    this.stepIds = stepIds;
    this.status = status;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  addStep(stepId: string): void {
    if (!this.stepIds.includes(stepId)) {
      this.stepIds.push(stepId);
      this.updatedAt = new Date();
    }
  }

  removeStep(stepId: string): void {
    const index = this.stepIds.indexOf(stepId);
    if (index > -1) {
      this.stepIds.splice(index, 1);
      this.updatedAt = new Date();
    }
  }

  update(updates: Partial<Omit<Product, 'id' | 'createdAt'>>): void {
    Object.assign(this, updates);
    this.updatedAt = new Date();
  }
}