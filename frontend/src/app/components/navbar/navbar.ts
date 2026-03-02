import { Component, HostListener, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  templateUrl: './navbar.html'
})
export class Navbar {
  private router = inject(Router);
  private auth = inject(AuthService);

  mobileMenuOpen = false;
  userMenuOpen = false;

  // ⭐ NEW: Scroll detection for advanced UI
  isScrolled = false;

  // Detect scroll on window
  @HostListener('window:scroll')
  onScroll() {
    this.isScrolled = window.scrollY > 10;
  }

  get isLoggedIn() {
    return this.auth.isLoggedIn();
  }

  get userRole() {
    return this.auth.getRole();
  }

  get userName() {
    return this.auth.getName();
  }

  get isFarmer() {
    return this.auth.hasRole('ROLE_FARMER');
  }

  get isAdmin() {
    return this.auth.isAdmin();
  }

  get isConsumer() {
    return this.auth.hasRole('ROLE_CONSUMER');
  }

  get isDistributor() {
    return this.auth.hasRole('ROLE_DISTRIBUTOR');
  }

  get isRetailer() {
    return this.auth.hasRole('ROLE_RETAILER');
  }

  get isGeneralUser() {
    // Roles that use the default dashboard/scanner
    const role = this.auth.getRole();
    return role === 'ROLE_FARMER' || role === 'ROLE_ADMIN';
  }

  // Detect clicks to close user menu when clicking outside
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    // Close user menu if clicking outside of it
    if (this.userMenuOpen && !target.closest('.relative')) {
      this.userMenuOpen = false;
    }
  }

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
    this.userMenuOpen = false;
  }

  toggleUserMenu() {
    this.userMenuOpen = !this.userMenuOpen;
  }

  closeMobileMenu() {
    this.mobileMenuOpen = false;
  }

  goToDashboard() {
    const role = this.auth.getRole();
    if (role === 'ROLE_FARMER') {
      this.router.navigate(['/dashboard']);
    } else if (role === 'ROLE_CONSUMER') {
      this.router.navigate(['/consumer/dashboard']);
    } else if (role === 'ROLE_DISTRIBUTOR') {
      this.router.navigate(['/distributor/dashboard']);
    } else if (role === 'ROLE_RETAILER') {
      this.router.navigate(['/retailer/dashboard']);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }

  logout() {
    this.auth.logout();
    this.closeMobileMenu();
    this.userMenuOpen = false;
    this.router.navigate(['/login']);
  }
}
