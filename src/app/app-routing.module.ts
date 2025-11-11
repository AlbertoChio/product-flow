import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProductListComponent } from './components/product/product-list/product-list.component';
import { ProductFormComponent } from './components/product/product-form/product-form.component';
import { StepListComponent } from './components/step/step-list/step-list.component';
import { StepFormComponent } from './components/step/step-form/step-form.component';
import { FieldListComponent } from './components/field/field-list/field-list.component';
import { FieldFormComponent } from './components/field/field-form/field-form.component';

const routes: Routes = [
  { path: '', redirectTo: '/products', pathMatch: 'full' },
  { path: 'products', component: ProductListComponent },
  { path: 'products/new', component: ProductFormComponent },
  { path: 'products/:id', component: ProductFormComponent },
  { path: 'steps', component: StepListComponent },
  { path: 'steps/new', component: StepFormComponent },
  { path: 'steps/:id', component: StepFormComponent },
  { path: 'fields', component: FieldListComponent },
  { path: 'fields/new', component: FieldFormComponent },
  { path: 'fields/:id', component: FieldFormComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
