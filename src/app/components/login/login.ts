import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../../../services/user.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css' 
})
export class Login {
  userService = inject(UserService);
  router = inject(Router);
  errorMessage: string = '';

  onLogin(formData: any) {
    this.userService.login(formData.username, formData.password).subscribe({
      next: (success: boolean) => {
        if (success) {
          this.router.navigate(['/home']);
        } else {
          this.errorMessage = 'שם משתמש או סיסמה שגויים';
        }
      },
      error: (err) => {
        console.error('Login error:', err);
        this.errorMessage = 'אירעה שגיאה בתקשורת עם השרת';
      }
    });
  }
}