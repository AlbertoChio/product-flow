import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Product, ProductStatus } from '../../../models/product.model';
import { ProductService } from '../../../services/product.service';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit {
  products$: Observable<Product[]>;
  ProductStatus = ProductStatus;

  constructor(private productService: ProductService) {
    this.products$ = this.productService.getProducts();
  }

  ngOnInit(): void {
  }

  deleteProduct(id: string): void {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(id);
    }
  }

  updateStatus(productId: string, status: ProductStatus): void {
    this.productService.updateProductStatus(productId, status);
  }

  getStatusClass(status: ProductStatus): string {
    switch (status) {
      case ProductStatus.DRAFT:
        return 'status-draft';
      case ProductStatus.ACTIVE:
        return 'status-active';
      case ProductStatus.COMPLETED:
        return 'status-completed';
      case ProductStatus.ARCHIVED:
        return 'status-archived';
      default:
        return '';
    }
  }
}
