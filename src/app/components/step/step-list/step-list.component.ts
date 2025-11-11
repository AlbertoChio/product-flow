import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Step } from '../../../models/step.model';
import { StepService } from '../../../services/step.service';

@Component({
  selector: 'app-step-list',
  templateUrl: './step-list.component.html',
  styleUrls: ['./step-list.component.scss']
})
export class StepListComponent implements OnInit {
  steps$: Observable<Step[]>;

  constructor(private stepService: StepService) {
    this.steps$ = this.stepService.getSteps();
  }

  ngOnInit(): void {
  }

  deleteStep(id: string): void {
    if (confirm('Are you sure you want to delete this step?')) {
      this.stepService.deleteStep(id);
    }
  }
}
