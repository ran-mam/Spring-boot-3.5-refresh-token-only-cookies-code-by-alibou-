import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';
import { TokenService } from '../../core/services/token.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, NgIf, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {

  email = '';
  password = '';
  error = '';

  constructor(private authService: AuthService, private router: Router, private tokenService : TokenService) {}

  login() {
    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: res => {
        document.cookie = `access_token=${res.access_token}; path=/`;
        document.cookie = `refresh_token=${res.refresh_token}; path=/`;
        this.router.navigate(['/dashboard']);
      },
      error: err => this.error = 'Invalid credentials'
    });
  }
}
