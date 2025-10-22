import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthenticationService } from '../../../services/authentication-service';
import { NgIf, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-login',
    templateUrl: './login.html',
    styleUrl: './login.css',
    imports: [NgIf, FormsModule, NgClass],
    standalone: true
})
export class Login implements OnInit {


  username: string = '';
  password: string = '';
  showPassword: boolean = false;
  invalidLogin: boolean = false;
  errorMessage: string = 'Invalid username or password';
  successMessage = "Authentication success";
  // Fonction toggle mot de passe
  togglePassword() {
    this.showPassword = !this.showPassword;
  }
  


  constructor(private router: Router,
    private loginservice: AuthenticationService) { }

  ngOnInit() {
  }

  /*checkLogin() {
    if (this.loginservice.authenticate(this.username, this.password)) {
     //console.log(this.username+" "+this.password)
      this.router.navigate([''])
    } else
      this.invalidLogin = true
  }*/
 checkLogin() {
    this.loginservice.authenticate(this.username, this.password).subscribe(
        (data:any) =>  { console.log(data), this.router.navigate(['/users'])},
        (error:any)  =>  this.invalidLogin = true
    );
  }
  
}