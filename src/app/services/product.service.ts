import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Product, ProductImpl, ProductStatus } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private productsSubject = new BehaviorSubject<Product[]>([]);
  public products$ = this.productsSubject.asObservable();

  constructor() {
    // Initialize with some sample data
    this.initializeSampleData();
  }

  private initializeSampleData(): void {
    const sampleProducts = [
      new ProductImpl('Mobile App', 'Cross-platform mobile application', [], ProductStatus.ACTIVE),
      new ProductImpl('Web Portal', 'Customer service web portal', [], ProductStatus.DRAFT),
      new ProductImpl('API Gateway', 'Microservices API gateway', [], ProductStatus.COMPLETED)
    ];
    this.productsSubject.next(sampleProducts);
  }

  getProducts(): Observable<Product[]> {
    return this.products$;
  }

  getProductById(id: string): Observable<Product | undefined> {
    return new Observable(observer => {
      const products = this.productsSubject.value;
      const product = products.find(p => p.id === id);
      observer.next(product);
      observer.complete();
    });
  }

  getProductsByStatus(status: ProductStatus): Observable<Product[]> {
    return new Observable(observer => {
      const products = this.productsSubject.value;
      const filteredProducts = products.filter(p => p.status === status);
      observer.next(filteredProducts);
      observer.complete();
    });
  }

  createProduct(
    name: string,
    description?: string,
    stepIds: string[] = [],
    status: ProductStatus = ProductStatus.DRAFT
  ): Product {
    const newProduct = new ProductImpl(name, description, stepIds, status);
    const currentProducts = this.productsSubject.value;
    this.productsSubject.next([...currentProducts, newProduct]);
    return newProduct;
  }

  updateProduct(id: string, updates: Partial<Omit<Product, 'id' | 'createdAt'>>): boolean {
    const currentProducts = this.productsSubject.value;
    const productIndex = currentProducts.findIndex(p => p.id === id);
    
    if (productIndex === -1) {
      return false;
    }

    const product = currentProducts[productIndex];
    if (product instanceof ProductImpl) {
      product.update(updates);
    } else {
      Object.assign(product, updates, { updatedAt: new Date() });
    }
    
    this.productsSubject.next([...currentProducts]);
    return true;
  }

  deleteProduct(id: string): boolean {
    const currentProducts = this.productsSubject.value;
    const productIndex = currentProducts.findIndex(p => p.id === id);
    
    if (productIndex === -1) {
      return false;
    }

    currentProducts.splice(productIndex, 1);
    this.productsSubject.next([...currentProducts]);
    return true;
  }

  addStepToProduct(productId: string, stepId: string): boolean {
    const currentProducts = this.productsSubject.value;
    const product = currentProducts.find(p => p.id === productId);
    
    if (!product) {
      return false;
    }

    if (product instanceof ProductImpl) {
      product.addStep(stepId);
    } else if (!product.stepIds.includes(stepId)) {
      product.stepIds.push(stepId);
      product.updatedAt = new Date();
    }
    
    this.productsSubject.next([...currentProducts]);
    return true;
  }

  removeStepFromProduct(productId: string, stepId: string): boolean {
    const currentProducts = this.productsSubject.value;
    const product = currentProducts.find(p => p.id === productId);
    
    if (!product) {
      return false;
    }

    if (product instanceof ProductImpl) {
      product.removeStep(stepId);
    } else {
      const index = product.stepIds.indexOf(stepId);
      if (index > -1) {
        product.stepIds.splice(index, 1);
        product.updatedAt = new Date();
      }
    }
    
    this.productsSubject.next([...currentProducts]);
    return true;
  }

  updateProductStatus(productId: string, status: ProductStatus): boolean {
    return this.updateProduct(productId, { status });
  }

  getAllProductStatuses(): ProductStatus[] {
    return Object.values(ProductStatus);
  }
}