import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-register',
  imports: [FormsModule, NgIf,RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
  // username = '';
  // email = '';
  // password = '';

  // constructor(
  //   private auth: AuthService,
  //   private router: Router
  // ) { }

  // register() {
  //   this.auth.register({
  //     username: this.username,
  //     email: this.email,
  //     password: this.password
  //   }).subscribe(() => this.router.navigate(['/login']));
  // }

  firstname = '';
  lastname = '';
  email = '';
  password = '';
  role: 'USER' | 'ADMIN' | 'MANAGER' = 'USER';
  error = '';

  constructor(private authService: AuthService, private router: Router) { }

  register() {
    this.authService.register({ firstname: this.firstname, lastname: this.lastname, email: this.email, password: this.password, role: this.role })
      .subscribe({
        next: res => {
          // document.cookie = `access_token=${res.access_token}; path=/`;
          // document.cookie = `refresh_token=${res.refresh_token}; path=/`;
          this.router.navigate(['/login']);
        },
        error: err => this.error = 'Registration failed'
      });
  }
}
