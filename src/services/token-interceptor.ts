import { HttpErrorResponse, HttpEvent, HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { inject } from '@angular/core';
import { Router } from '@angular/router';

export const tokenInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn): Observable<HttpEvent<any>> => {
  
  // Injection du Router à l'intérieur de la fonction d'interception
  const router = inject(Router);

  // 1. Récupération du token
  const token = sessionStorage.getItem('token');

  // 2. Clonage et ajout du header d'Authorization
  let clonedReq = req;
  if (token) {
    // console.log("token", token); // Décommenter pour debug
    clonedReq = req.clone({
      setHeaders: {
        'Authorization': `Bearer ${token}`
      }
    });
  }

  // 3. Exécution de la requête et gestion des erreurs
  return next(clonedReq).pipe(
    catchError((error: HttpErrorResponse) => {
      
      if (error.status === 401) {
        console.error("Erreur 401: Token invalide ou expiré. Redirection vers la page de connexion.");
        
        // Nettoyage de la session et redirection
        sessionStorage.clear();
        
        // Utilisation du Router injecté pour naviguer
        router.navigate(['login']); 
      }
      
      // Renvoyer l'erreur pour que l'Observable d'origine échoue
      return throwError(() => error);
    })
  );
};
