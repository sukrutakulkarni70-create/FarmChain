import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  standalone: true,
  selector: 'app-login',
  templateUrl: './login.html',
  imports: [CommonModule, FormsModule, RouterModule]
})
export class Login {
  email = '';
  password = '';

  constructor(
    private http: HttpClient,
    private router: Router,
    private auth: AuthService
  ) { }

  login() {
    this.http.post<any>(`${environment.apiUrl}/auth/login`, {
      email: this.email,
      password: this.password
    }).subscribe({
      next: (res) => {
        // Store token, role, name, email in localStorage via AuthService
        this.auth.setAuthFromResponse(res);
        // Redirect based on role
        this.redirectByRole(res.role);
      },
      error: (err) => {
        const msg = err?.error?.error || err?.error?.message || 'Invalid email or password';
        alert(msg);
      }
    });
  }

  private redirectByRole(role: string | null) {
    const r = (role || '').toUpperCase().replace(/^ROLE_/, '');
    if (r === 'FARMER') {
      this.router.navigate(['/products/my']);
    } else if (r === 'DISTRIBUTOR') {
      this.router.navigate(['/distributor/dashboard']);
    } else if (r === 'RETAILER') {
      this.router.navigate(['/retailer/dashboard']);
    } else if (r === 'CONSUMER') {
      this.router.navigate(['/consumer/dashboard']);
    } else if (r === 'ADMIN') {
      this.router.navigate(['/admin/overview']);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }
}
