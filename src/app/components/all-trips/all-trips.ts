import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TripService } from '../../../services/trip.service'; 
import { UserService } from '../../../services/user.service';
import { BookingService } from '../../../services/booking.service';
import { Trip } from '../../../models/trip.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-all-trips',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './all-trips.html',
  styleUrl: './all-trips.css',
})
export class AllTrips implements OnInit {
  private tripService = inject(TripService);
  private userService = inject(UserService);
  private bookingService = inject(BookingService);
  private cdr = inject(ChangeDetectorRef);

  trips: Trip[] = [];
  isAdmin: boolean = false;
  hasBookingsMap: { [key: string]: boolean } = {};

  ngOnInit() {
    const user = this.userService.getCurrentUser();
    this.isAdmin = user?.isAdmin || false;
    this.loadTrips();
  }

  loadTrips() {
    this.tripService.getTrips().subscribe({
      next: (data: Trip[]) => {
        this.trips = data;
        this.checkAllBookings(); 
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading trips:', err)
    });
  }

  private checkAllBookings() {
    if (this.trips.length === 0) return;

    const checks = this.trips.map(t => this.bookingService.checkIfTripHasBookings(t.id));
    
    forkJoin(checks).subscribe((results: boolean[]) => {
      this.trips.forEach((t, i) => {
        this.hasBookingsMap[t.id.toString()] = results[i];
      });
      this.cdr.detectChanges();
    });
  }

  onDelete(id: string) {
    if (this.hasBookingsMap[id.toString()]) {
      alert('לא ניתן למחוק טיול עם נרשמים פעילים!');
      return;
    }

    if (confirm('האם אתה בטוח שברצונך למחוק את הטיול?')) {
      this.tripService.deleteTrip(id).subscribe({
        next: () => {
          this.trips = this.trips.filter(t => t.id !== id);
          this.cdr.detectChanges();
        },
        error: (err) => alert('המחיקה נכשלה. נסה שוב מאוחר יותר.')
      });
    }
  }

  
}