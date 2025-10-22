import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../environments/environment.development';
import { map, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {


 constructor(private httpClient: HttpClient) { }

  authenticate(username: any, password: any) {
    return this.httpClient.post(environment.authUrl, {
      "username": username,
      "password": password
    }).pipe(
      tap((data: any) => {
        console.log("Données reçues de l'API :", data);
        sessionStorage.setItem('token', data.accessToken);
        sessionStorage.setItem('email', data.email);
        sessionStorage.setItem('username', data.username);
        sessionStorage.setItem('roles', data.roles);
        sessionStorage.setItem('firstName', data.firstName);
        sessionStorage.setItem('lastName', data.lastName);
        sessionStorage.setItem('position', data.position);
      })
    );
  }

  isUserLoggedIn() {
    return sessionStorage.getItem('token') !== null;
  }

  logOut() {
    sessionStorage.clear();
  }

}