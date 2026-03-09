import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TripService } from '../../../services/trip.service';
import { BookingService } from '../../../services/booking.service';
import { Trip } from '../../../models/trip.model';

@Component({
  selector: 'app-update-trip',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule], 
  templateUrl: './update-trip.html',
  styleUrl: './update-trip.css'
})
export class UpdateTrip implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private tripService = inject(TripService);
  private bookingService = inject(BookingService);

  tripId!: string;
  hasBookings: boolean = false;
  errorMessage: string = '';

  form = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(3), Validators.maxLength(20)]),
    destination: new FormControl('', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]),
    startDate: new FormControl('', [Validators.required, Validators.pattern(/^\d{4}-\d{2}-\d{2}$/)]),
    endDate: new FormControl('', [Validators.required, Validators.pattern(/^\d{4}-\d{2}-\d{2}$/)]),
    price: new FormControl(0, [Validators.required, Validators.min(0)]),
    description: new FormControl('', [Validators.required, Validators.minLength(20), Validators.maxLength(200)]),
    image: new FormControl('', Validators.required),
  }, { validators: this.dateValidator });

  ngOnInit() {
    this.tripId = this.route.snapshot.paramMap.get('id') || '';
    
    if (this.tripId) {
      this.tripService.getTripById(this.tripId).subscribe(trip => {
        this.form.patchValue({
          name: trip.name,
          destination: trip.destination,
          startDate: trip.startDate,
          endDate: trip.endDate,
          price: trip.price,
          description: trip.description,
          image: trip.image
        });
      });

      this.bookingService.checkIfTripHasBookings(this.tripId).subscribe(has => {
        this.hasBookings = has;
      });
    }
  }

  dateValidator(control: AbstractControl): ValidationErrors | null {
    const startDate = control.get('startDate')?.value;
    const endDate = control.get('endDate')?.value;

    if (!startDate || !endDate) return null;

    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) return { startDateInPast: true };
    if (end < today) return { endDateInPast: true };
    if (end < start) return { endDateBeforeStart: true };
    if (end.getTime() === start.getTime()) return { sameDate: true };

    return null;
  }

  onUpdate() {
    if (this.hasBookings) {
      alert('לא ניתן לערוך טיול שיש לו נרשמים!');
      return;
    }

    if (this.form.valid) {
      const updatedTrip: Trip = {
        id: this.tripId,
        name: this.form.value.name || '',
        destination: this.form.value.destination || '',
        startDate: this.form.value.startDate || '',
        endDate: this.form.value.endDate || '',
        price: Number(this.form.value.price) || 0,
        description: this.form.value.description || '',
        image: this.form.value.image || ''
      };

      this.tripService.updateTrip(this.tripId, updatedTrip).subscribe({
        next: () => {
          alert('הטיול עודכן בהצלחה!');
          this.router.navigate(['/home/all-trips']);
        },
        error: () => {
          this.errorMessage = 'שגיאה בעדכון הטיול';
        }
      });
    } else {
      this.form.markAllAsTouched();
    }
  }

  onCancel() {
    this.router.navigate(['/home/all-trips']);
  }
}