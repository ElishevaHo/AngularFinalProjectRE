import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BookingService } from '../../../services/booking.service';
import { TripService } from '../../../services/trip.service';
import { UserService } from '../../../services/user.service';
import { Trip } from '../../../models/trip.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-my-trips',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './my-trips.html',
  styleUrl: './my-trips.css'
})
export class MyTrips implements OnInit {
  private bookingService = inject(BookingService);
  private tripService = inject(TripService);
  private userService = inject(UserService);
  private cdr = inject(ChangeDetectorRef);

  bookedTrips: Trip[] = [];
  isLoading: boolean = true;

  ngOnInit() {
    this.loadMyTrips();
  }

  loadMyTrips() {
    const user = this.userService.getCurrentUser();
    if (!user) return;

    this.isLoading = true;
    this.bookingService.getUserBookings(user.id).subscribe({
      next: (bookings) => {
        if (bookings.length === 0) {
          this.bookedTrips = [];
          this.isLoading = false;
          this.cdr.detectChanges();
          return;
        }

        const tripRequests = bookings.map(b => this.tripService.getTripById(b.tripId));
        
        forkJoin(tripRequests).subscribe((trips: Trip[]) => {
          this.bookedTrips = trips;
          this.isLoading = false;
          this.cdr.detectChanges();
        });
      },
      error: (err) => {
        console.error('Error loading my trips:', err);
        this.isLoading = false;
      }
    });
  }

  onCancelBooking(tripId: string) {
    const user = this.userService.getCurrentUser();
    if (!user) return;

    if (confirm('האם אתה בטוח שברצונך לבטל את ההרשמה לטיול זה?')) {
      this.bookingService.getUserBookings(user.id).subscribe(bookings => {
        const bookingToDelete = bookings.find(b => b.tripId === tripId);
        if (bookingToDelete) {
          this.bookingService.deleteBooking(bookingToDelete.id).subscribe(() => {
            alert('ההרשמה בוטלה');
            this.loadMyTrips();
          });
        }
      });
    }
  }
}