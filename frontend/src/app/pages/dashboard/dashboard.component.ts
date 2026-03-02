import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ProductService } from '../../services/product.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private productService = inject(ProductService);

  user: any = null;
  activeCrops = 0;
  totalStock = 1200;
  harvestsThisMonth = 0;
  lowStockCount = 1;

  today = new Date();
  recentProducts: any[] = [];
  loadingProducts = true;

  ngOnInit(): void {
    // Load user info
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      this.user = JSON.parse(storedUser);
    } else {
      const name = this.authService.getName();
      const role = this.authService.getRole();
      this.user = { name: name || 'User', role: role };
    }

    // Load recent products (first 3)
    this.productService.getMyProducts(0, 3).subscribe({
      next: (res) => {
        this.recentProducts = res?.content?.slice(0, 3) || [];
        this.activeCrops = res?.totalElements || 0;
        // Count harvests this month from the most recent page
        const thisMonth = new Date().getMonth();
        const thisYear = new Date().getFullYear();
        this.harvestsThisMonth = (res?.content || []).filter((p: any) => {
          if (!p.harvestDate) return false;
          const d = new Date(p.harvestDate);
          return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
        }).length;
        this.loadingProducts = false;
      },
      error: () => {
        this.loadingProducts = false;
      }
    });
  }

  getImageUrl(path: string): string {
    if (!path) return '';
    return path.startsWith('http') ? path : `http://localhost:8080${path}`;
  }
}