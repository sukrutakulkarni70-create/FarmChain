import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const JwtInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);

    // Read token from AuthService (backed by localStorage 'fcx_token')
    const token = authService.current.token;

    // --- DEBUG (remove after confirming auth works) ---
    console.log(`[JwtInterceptor] ${req.method} ${req.url}`);
    console.log(`[JwtInterceptor] token present: ${!!token}`);
    // --------------------------------------------------

    if (token) {
        req = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        });
        console.log('[JwtInterceptor] Authorization header attached.');
    } else {
        console.warn('[JwtInterceptor] No token found — request sent WITHOUT Authorization header.');
    }

    return next(req);
};
