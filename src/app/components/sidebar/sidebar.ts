import { Component, OnInit } from '@angular/core';
import { AuthenticationService } from '../../../services/authentication-service';
import { NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-sidebar',
    templateUrl: './sidebar.html',
    styleUrls: ['./sidebar.css'],
    imports: [NgIf, RouterLink],
    standalone: true
})
export class Sidebar implements OnInit {

  userRoles: string[] = [];
  firstName: string | null = null;
  lastName: string | null = null;
  userPosition: string | null = null;

  constructor(private authService: AuthenticationService) { }

  ngOnInit(): void {
    const rolesString = sessionStorage.getItem('roles');
    if (rolesString) {
      this.userRoles = rolesString.split(',').map(role => role.trim());
    }

    // Récupérer le prénom, le nom de famille et la position de la session
    this.firstName = sessionStorage.getItem('firstName');
    this.lastName = sessionStorage.getItem('lastName');
    this.userPosition = sessionStorage.getItem('position');

  }

  isSuperAdmin(): boolean {
    return this.userRoles.includes('SUPER_ADMIN');
  }

  isAdmin(): boolean {
    return this.userRoles.includes('ADMIN');
  }

  isUser(): boolean {
    return this.userRoles.includes('USER');
  }
}