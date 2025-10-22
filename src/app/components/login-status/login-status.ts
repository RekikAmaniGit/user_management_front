import { Component, OnInit } from '@angular/core';
import { AuthenticationService } from '../../../services/authentication-service';
import { NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-login-status',
    templateUrl: './login-status.html',
    styleUrl: './login-status.css',
    imports: [NgIf, RouterLink],
    standalone: true
})
export class LoginStatus {

  isAuthenticated: boolean = false;
  profileJson: string | undefined;
  userEmail: string | undefined;
  storage: Storage = sessionStorage;

  constructor(public loginService: AuthenticationService) {}

  ngOnInit(): void {
  }
  
}