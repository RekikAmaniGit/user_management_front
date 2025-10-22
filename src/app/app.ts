import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AppSidebar } from "./layout/component/app.sidebar";
import { Search } from "./components/search/search";
import { LoginStatus } from "./components/login-status/login-status";
import { AuthenticationService } from '../services/authentication-service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AppSidebar, Search, LoginStatus,CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  constructor(public loginService: AuthenticationService) {}
  protected readonly title = signal('UserManagementFront');

}
