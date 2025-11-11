import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Step, StepImpl } from '../models/step.model';

@Injectable({
  providedIn: 'root'
})
export class StepService {
  private stepsSubject = new BehaviorSubject<Step[]>([]);
  public steps$ = this.stepsSubject.asObservable();

  constructor() {
    // Initialize with some sample data
    this.initializeSampleData();
  }

  private initializeSampleData(): void {
    const sampleSteps = [
      new StepImpl('Planning', 1, 'Initial planning phase'),
      new StepImpl('Development', 2, 'Development and implementation phase'),
      new StepImpl('Testing', 3, 'Quality assurance and testing phase'),
      new StepImpl('Deployment', 4, 'Production deployment phase')
    ];
    this.stepsSubject.next(sampleSteps);
  }

  getSteps(): Observable<Step[]> {
    return this.steps$;
  }

  getStepById(id: string): Observable<Step | undefined> {
    return new Observable(observer => {
      const steps = this.stepsSubject.value;
      const step = steps.find(s => s.id === id);
      observer.next(step);
      observer.complete();
    });
  }

  getStepsByIds(ids: string[]): Observable<Step[]> {
    return new Observable(observer => {
      const steps = this.stepsSubject.value;
      const filteredSteps = steps.filter(s => ids.includes(s.id));
      observer.next(filteredSteps);
      observer.complete();
    });
  }

  createStep(
    name: string,
    order: number,
    description?: string,
    fieldIds: string[] = []
  ): Step {
    const newStep = new StepImpl(name, order, description, fieldIds);
    const currentSteps = this.stepsSubject.value;
    this.stepsSubject.next([...currentSteps, newStep]);
    return newStep;
  }

  updateStep(id: string, updates: Partial<Omit<Step, 'id' | 'createdAt'>>): boolean {
    const currentSteps = this.stepsSubject.value;
    const stepIndex = currentSteps.findIndex(s => s.id === id);
    
    if (stepIndex === -1) {
      return false;
    }

    const step = currentSteps[stepIndex];
    if (step instanceof StepImpl) {
      step.update(updates);
    } else {
      Object.assign(step, updates, { updatedAt: new Date() });
    }
    
    this.stepsSubject.next([...currentSteps]);
    return true;
  }

  deleteStep(id: string): boolean {
    const currentSteps = this.stepsSubject.value;
    const stepIndex = currentSteps.findIndex(s => s.id === id);
    
    if (stepIndex === -1) {
      return false;
    }

    currentSteps.splice(stepIndex, 1);
    this.stepsSubject.next([...currentSteps]);
    return true;
  }

  addFieldToStep(stepId: string, fieldId: string): boolean {
    const currentSteps = this.stepsSubject.value;
    const step = currentSteps.find(s => s.id === stepId);
    
    if (!step) {
      return false;
    }

    if (step instanceof StepImpl) {
      step.addField(fieldId);
    } else if (!step.fieldIds.includes(fieldId)) {
      step.fieldIds.push(fieldId);
      step.updatedAt = new Date();
    }
    
    this.stepsSubject.next([...currentSteps]);
    return true;
  }

  removeFieldFromStep(stepId: string, fieldId: string): boolean {
    const currentSteps = this.stepsSubject.value;
    const step = currentSteps.find(s => s.id === stepId);
    
    if (!step) {
      return false;
    }

    if (step instanceof StepImpl) {
      step.removeField(fieldId);
    } else {
      const index = step.fieldIds.indexOf(fieldId);
      if (index > -1) {
        step.fieldIds.splice(index, 1);
        step.updatedAt = new Date();
      }
    }
    
    this.stepsSubject.next([...currentSteps]);
    return true;
  }

  reorderSteps(steps: Step[]): void {
    steps.forEach((step, index) => {
      step.order = index + 1;
      step.updatedAt = new Date();
    });
    this.stepsSubject.next([...steps]);
  }
}