import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TripService } from '../../../services/trip.service';
import { BookingService } from '../../../services/booking.service';
import { UserService } from '../../../services/user.service';
import { Trip } from '../../../models/trip.model';
import { Booking } from '../../../models/booking.model';

@Component({
  selector: 'app-trip-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './trip-details.html',
  styleUrl: './trip-details.css'
})
export class TripDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private tripService = inject(TripService);
  private bookingService = inject(BookingService);
  private userService = inject(UserService);
  private cdr = inject(ChangeDetectorRef);

  trip?: Trip;
  totalParticipants: number = 0; 
  isUserRegistered: boolean = false; 
  currentBookingId?: string; 
  myBookingPeople: number = 0; 
  numToBook: number = 1;
  fromMyTrips: boolean = false; 
  isAdmin: boolean = false; 

  ngOnInit() {
    const tripId = this.route.snapshot.paramMap.get('id');
    const currentUser = this.userService.getCurrentUser();
    
    this.fromMyTrips = this.route.snapshot.queryParamMap.get('from') === 'my-trips';

     this.isAdmin = !!currentUser?.isAdmin; 
     
    if (tripId) {
      this.tripService.getTripById(tripId).subscribe(t => {
        this.trip = t;
        this.cdr.detectChanges();
      });
      this.loadBookingData(tripId, currentUser?.id);
    }
  }

  loadBookingData(tripId: string, userId?: string) {
    this.bookingService.getAllBookings().subscribe(allBookings => {
      const tripBookings = allBookings.filter(b => b.tripId === tripId);
      
      this.totalParticipants = tripBookings.reduce((sum, b) => sum + b.people, 0);

      if (userId) {
        const myBooking = tripBookings.find(b => b.userId === userId);
        if (myBooking) {
          this.isUserRegistered = true;
          this.currentBookingId = myBooking.id;
          this.myBookingPeople = myBooking.people;
        }
      }
      this.cdr.detectChanges();
    });
  }

  onRegister() {
    const user = this.userService.getCurrentUser();
    if (!user || !this.trip) {
      alert('עליך להיות מחובר כדי להירשם');
      return;
    }

    const newBooking: Booking = {
      id: Math.random().toString(36).substring(2, 9),
      tripId: this.trip.id,
      userId: user.id,
      people: this.numToBook
    };

    this.bookingService.addBooking(newBooking).subscribe({
      next: () => {
        alert('הרשמה בוצעה בהצלחה!');
        this.router.navigate(['/home/my-trips']);
      },
      error: () => alert('שגיאה בתהליך ההרשמה')
    });
  }

  onCancelBooking() {
    if (this.currentBookingId && confirm('האם את בטוחה שברצונך לבטל את ההרשמה?')) {
      this.bookingService.deleteBooking(this.currentBookingId).subscribe({
        next: () => {
          alert('ההרשמה בוטלה בהצלחה');
          this.router.navigate(['/home/my-trips']);
        }
      });
    }
  }
}