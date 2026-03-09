



import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../../../services/user.service';
import { CommonModule } from '@angular/common';
import { User } from '../../../models/user.model'; 

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink, CommonModule],
  templateUrl: './register.html',
  styleUrl: './register.css' 
})
export class Register {
  userService = inject(UserService);
  router = inject(Router);
  errorMessage: string = '';

  onRegister(formData: any) {
    if (formData.password !== formData.verifyPassword) {
      this.errorMessage = 'הסיסמאות אינן תואמות';
      return;
    }

    this.userService.isUsernameTaken(formData.username).subscribe({
      next: (isTaken: boolean) => {
        if (isTaken) {
          this.errorMessage = 'שם המשתמש כבר תפוס';
        } else {
          const newUser: User = {
            id: Math.random().toString(36).substring(2, 9), 
            name: formData.username,
            email: formData.email || '',
            password: formData.password,
            isAdmin: false
          };

          this.userService.registerUser(newUser).subscribe({
            next: () => {
              this.router.navigate(['/home']);
            },
            error: (err) => {
              this.errorMessage = 'שגיאה ברישום המשתמש';
              console.error(err);
            }
          });
        }
      },
      error: (err) => console.error('Error checking username:', err)
    });
  }
}