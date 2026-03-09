
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Booking } from '../models/booking.model'; 

@Injectable({ providedIn: 'root' })
export class BookingService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/bookings';

  addBooking(booking: Booking): Observable<Booking> {
    return this.http.post<Booking>(this.apiUrl, booking);
  }

getAllBookings(): Observable<Booking[]> {
  return this.http.get<Booking[]>(this.apiUrl);
}
  getUserBookings(userId: string): Observable<Booking[]> {
    return this.http.get<Booking[]>(this.apiUrl).pipe(
      map((bookings: Booking[]) => bookings.filter(b => b.userId === userId))
    );
  }

  deleteBooking(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  checkIfTripHasBookings(tripId: string): Observable<boolean> {
    return this.http.get<Booking[]>(this.apiUrl).pipe(
      map((bookings: Booking[]) => bookings.some(b => b.tripId === tripId))
    );
  }
}