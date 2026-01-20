import { Component, OnInit } from '@angular/core';
import { AdminService } from '../../core/services/admin.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  imports: [],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  message = '';

  constructor(
    private authService: AuthService,
    private adminService: AdminService) {}

  ngOnInit(): void {
    this.getAdmin();
    console.log(this.authService.getRole())
  }

  getAdmin() {
    this.adminService.get().subscribe({
      next: (res => {
        console.log(res)
      }),
      error : (err => console.log(err))
    })
  }

  logout() {
    this.authService.logout().subscribe();
  }
}
