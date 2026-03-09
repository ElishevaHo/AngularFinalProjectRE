import { Component, inject, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormControl, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { TripService } from '../../../services/trip.service';
import { UserService } from '../../../services/user.service'; 
import { Trip } from '../../../models/trip.model';

@Component({
  selector: 'app-add-trip',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './add-trip.html',
  styleUrl: './add-trip.css',
})
export class AddTrip implements OnInit {
  private tripService = inject(TripService);
  private userService = inject(UserService);
  private router = inject(Router);

  form = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(3)]),
    destination: new FormControl('', [Validators.required]),
    startDate: new FormControl('', [Validators.required]),
    endDate: new FormControl('', [Validators.required]),
    price: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
    description: new FormControl('', [Validators.required, Validators.minLength(20)]),
    image: new FormControl('', [Validators.required]),
  }, { validators: this.dateValidator });

  ngOnInit() {
    const user = this.userService.getCurrentUser();
    if (!user || !user.isAdmin) {
      this.router.navigate(['/login']);
    }
  }

  dateValidator(control: AbstractControl): ValidationErrors | null {
    const startVal = control.get('startDate')?.value;
    const endVal = control.get('endDate')?.value;
    if (!startVal || !endVal) return null;

    const start = new Date(startVal);
    const end = new Date(endVal);
    const today = new Date();
    today.setHours(0,0,0,0);

    const errors: any = {};
    if (start < today) errors.startDateInPast = true;
    if (end < start) errors.endDateBeforeStart = true;
    
    return Object.keys(errors).length > 0 ? errors : null;
  }

  onSubmit() {
  if (this.form.valid) {
    const newTrip = { 
      ...this.form.value, 
      price: Number(this.form.value.price) 
    };
    
    this.tripService.addTrip(newTrip as Trip).subscribe({
      next: () => {
        alert('הטיול נשמר בהצלחה!');
        this.router.navigate(['/home/all-trips']); 
      },
      error: (err) => {
        console.error('Error adding trip:', err);
        alert('חלה שגיאה בשמירת הטיול.');
      }
    });
  } else {
    this.form.markAllAsTouched();
  }
}
}
