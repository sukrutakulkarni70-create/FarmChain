import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-role-redirect',
    standalone: true,
    template: '<div>Redirecting...</div>'
})
export class RoleRedirectComponent implements OnInit {
    private authService = inject(AuthService);
    private router = inject(Router);

    ngOnInit(): void {
        const role = this.authService.getRole();

        if (role === 'ROLE_FARMER') {
            this.router.navigate(['/dashboard']);
        } else if (role === 'ROLE_CONSUMER') {
            this.router.navigate(['/consumer/dashboard']);
        } else if (role === 'ROLE_DISTRIBUTOR') {
            this.router.navigate(['/distributor/dashboard']);
        } else if (role === 'ROLE_RETAILER') {
            this.router.navigate(['/retailer/dashboard']);
        } else {
            // Default to home or login if no role found
            this.router.navigate(['/login']);
        }
    }
}
