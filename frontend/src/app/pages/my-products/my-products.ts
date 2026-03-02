import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { TitleCasePipe } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, TitleCasePipe],
  templateUrl: './my-products.html',
})
export class MyProducts implements OnInit {
  products: any[] = [];
  loading = true;
  errorMessage = '';
  page = 0;
  size = 9;
  totalPages = 0;
  totalItems = 0;
  retryMessage = '';

  constructor(
    private http: HttpClient,
    private router: Router,
    private authService: AuthService
  ) { }

  ngOnInit() {
    // Guard: if no token, redirect to login immediately
    const token = this.authService.current.token || localStorage.getItem('fcx_token');
    if (!token) {
      console.warn('[MyProducts] No JWT token found — redirecting to login.');
      this.router.navigate(['/login']);
      return;
    }
    this.load();
  }

  load(page: number = 0) {
    this.loading = true;
    this.errorMessage = '';
    this.retryMessage = '';

    console.log('[MyProducts] Loading page', page, '— token present:', !!this.authService.current.token);

    this.http
      .get<any>(`/api/products/my?page=${page}&size=${this.size}&sort=id,desc`)
      .pipe(
        catchError((err) => {
          this.loading = false;
          const status = err?.status;

          console.error('[MyProducts] HTTP error:', status, err?.error);

          if (status === 401) {
            // Token missing or expired
            this.errorMessage = 'Session expired. Please log in again.';
            console.warn('[MyProducts] 401 Unauthorized — clearing auth and redirecting to login.');
            this.authService.logout();
            // logout() now navigates to /login automatically
          } else if (status === 403) {
            this.errorMessage = 'Access denied. Your account does not have FARMER role.';
          } else if (status === 0 || status === 503) {
            this.errorMessage = 'Cannot reach server. Make sure the backend is running on port 8080.';
          } else {
            this.errorMessage = `Error loading products (status ${status}).`;
          }

          return throwError(() => err);
        })
      )
      .subscribe({
        next: (res) => {
          console.log('[MyProducts] Response received:', res);
          // Backend returns Page<Product> — must read .content
          this.products = res?.content || [];
          this.page = res?.number ?? 0;
          this.totalPages = res?.totalPages ?? 1;
          this.totalItems = res?.totalElements ?? this.products.length;
          this.loading = false;
          this.errorMessage = '';
          console.log(`[MyProducts] Loaded ${this.products.length} products (total: ${this.totalItems})`);
        },
      });
  }

  nextPage() {
    if (this.page < this.totalPages - 1) this.load(this.page + 1);
  }

  prevPage() {
    if (this.page > 0) this.load(this.page - 1);
  }

  generateQr(id: number) {
    this.http.post<any>(`/api/products/${id}/qrcode`, {}).subscribe({
      next: (res) => {
        const product = this.products.find((p) => p.id === id)!;
        const url = res.qrPath.startsWith('http')
          ? res.qrPath
          : `http://localhost:8080${res.qrPath}`;
        const filename = this.generateFilename(product);

        // Download the QR code automatically
        this.http.get(url, { responseType: 'blob' }).subscribe((blob) => {
          const a = document.createElement('a');
          a.href = window.URL.createObjectURL(blob);
          a.download = filename;
          a.click();
          window.URL.revokeObjectURL(a.href);
        });

        this.showSuccessMessage(id, filename);
        this.load(this.page);
      },
      error: (err) => alert(err.error?.message || 'Failed to generate QR'),
    });
  }

  private showSuccessMessage(productId: number, filename: string) {
    const notification = document.createElement('div');
    notification.className =
      'fixed top-4 right-4 bg-emerald-500 text-white px-6 py-4 rounded-lg shadow-2xl z-50 animate-bounce';
    notification.innerHTML = `
      <div class="flex items-center gap-3">
        <span class="text-2xl">✅</span>
        <div>
          <p class="font-bold">QR Code Generated!</p>
          <p class="text-sm">${filename}</p>
        </div>
      </div>
    `;
    document.body.appendChild(notification);

    setTimeout(() => {
      const productCard = document.querySelector(`[data-product-id="${productId}"]`);
      if (productCard) {
        productCard.classList.add('ring-4', 'ring-emerald-500', 'scale-105');
        setTimeout(() => {
          productCard.classList.remove('ring-4', 'ring-emerald-500', 'scale-105');
        }, 2000);
      }
    }, 100);

    setTimeout(() => notification.remove(), 3000);
  }

  downloadQr(id: number) {
    const product = this.products.find((p) => p.id === id);
    if (!product?.qrCodePath) return;

    const url = this.getQrUrl(product.qrCodePath);
    const filename = this.generateFilename(product);

    this.http.get(url, { responseType: 'blob' }).subscribe((blob) => {
      const a = document.createElement('a');
      a.href = window.URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(a.href);

      const notification = document.createElement('div');
      notification.className =
        'fixed bottom-4 right-4 bg-blue-500 text-white px-6 py-3 rounded-lg shadow-xl z-50';
      notification.innerHTML = `
        <div class="flex items-center gap-2">
          <span class="text-xl">⬇️</span>
          <span class="font-semibold">Downloaded: ${filename}</span>
        </div>
      `;
      document.body.appendChild(notification);
      setTimeout(() => notification.remove(), 2500);
    });
  }

  viewQr(qrPath: string) {
    const url = this.getQrUrl(qrPath);
    window.open(url, '_blank');
  }

  private generateFilename(product: any): string {
    const cleanName = (product.cropName || 'Product')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return `QR_${cleanName}_${product.id}.png`;
  }

  getImageUrl(path: string): string {
    return path?.startsWith('http') ? path : `http://localhost:8080${path}`;
  }

  getQrUrl(path: string): string {
    return path?.startsWith('http') ? path : `http://localhost:8080${path}`;
  }

  formatDate(date: string | null): string {
    if (!date) return 'Unknown Date';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }

  getCropEmoji(name: string): string {
    const n = (name || '').toLowerCase();
    const map: Record<string, string> = {
      onion: '🧅',
      tomato: '🍅',
      mango: '🥭',
      potato: '🥔',
      rice: '🌾',
      banana: '🍌',
      apple: '🍎',
      orange: '🍊',
      grape: '🍇',
      wheat: '🌿',
      corn: '🌽',
      carrot: '🥕',
      cucumber: '🥒',
      strawberry: '🍓',
      watermelon: '🍉',
    };
    return Object.keys(map).find((k) => n.includes(k))
      ? map[Object.keys(map).find((k) => n.includes(k))!]
      : '🌱';
  }
}
