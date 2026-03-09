import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterModule, RouterOutlet } from '@angular/router';
import { UserService } from '../../../services/user.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterOutlet],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {
  userService = inject(UserService);
  router = inject(Router);
  
  userName: string = '';
  isAdmin: boolean = false; 

  ngOnInit() {
    const user = this.userService.getCurrentUser();
    
    if (!user) {
      this.router.navigate(['/login']);
    } else {
      this.userName = user.name;
      this.isAdmin = !!user.isAdmin; 
    }
  }

  onLogout() {
    this.userService.logout();
    this.router.navigate(['/login']);
  }
}