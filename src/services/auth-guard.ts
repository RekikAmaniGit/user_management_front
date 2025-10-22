import { CanActivateFn, Router } from '@angular/router';
import { AuthenticationService } from './authentication-service';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = (route, state) => {
  // Use inject() to get instances of the services
  const authService = inject(AuthenticationService);
  const router = inject(Router);

  // Replicate the logic from the old canActivate() method
  if (authService.isUserLoggedIn()) {
    return true; // Allow navigation
  }

  // Redirect to the login page and block navigation
  router.navigate(['login']);
  return false;
};