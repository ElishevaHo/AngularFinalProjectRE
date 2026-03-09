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








// import { Component, inject, OnInit } from '@angular/core';
// import { ReactiveFormsModule, FormControl, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
// import { Router } from '@angular/router';
// import { TripService } from '../../../services/trip.service';
// import { UserService } from '../../../services/user.service'; 
// import { Trip } from '../../../models/trip.model';
// import { CommonModule } from '@angular/common';

// @Component({
//   selector: 'app-add-trip',
//   standalone: true,
//   imports: [ReactiveFormsModule, CommonModule],
//   templateUrl: './add-trip.html',
//   styleUrl: './add-trip.css',
// })
// export class AddTrip implements OnInit {
//   private tripService = inject(TripService);
//   private userService = inject(UserService);
//   private router = inject(Router);

//   // הגדרת הטופס עם כל הוולידציות המחמירות מהקוד הראשון
//   form = new FormGroup({
//     name: new FormControl('', [
//       Validators.required, 
//       Validators.minLength(3), 
//       Validators.maxLength(20)
//     ]),
//     destination: new FormControl('', [
//       Validators.required, 
//       Validators.minLength(3), 
//       Validators.maxLength(20)
//     ]),
//     startDate: new FormControl('', [
//       Validators.required, 
//       Validators.pattern(/^\d{4}-\d{2}-\d{2}$/) // פורמט תאריך תקין
//     ]),
//     endDate: new FormControl('', [
//       Validators.required, 
//       Validators.pattern(/^\d{4}-\d{2}-\d{2}$/) // פורמט תאריך תקין
//     ]),
//     price: new FormControl<number | null>(null, [
//       Validators.required, 
//       Validators.min(0)
//     ]),
//     description: new FormControl('', [
//       Validators.required, 
//       Validators.minLength(20), 
//       Validators.maxLength(200)
//     ]),
//     image: new FormControl('', [Validators.required]),
//   }, { validators: this.dateValidator });

//   ngOnInit() {
//     // בדיקת הרשאות מנהל בכניסה לדף
//     const user = this.userService.getCurrentUser();
//     if (!user || !user.isAdmin) {
//       this.router.navigate(['/login']);
//     }
//   }

//   // פונקציית וולידציה לתאריכים (Custom Validator)
//   dateValidator(control: AbstractControl): ValidationErrors | null {
//     const startDateVal = control.get('startDate')?.value;
//     const endDateVal = control.get('endDate')?.value;

//     if (!startDateVal || !endDateVal) return null;

//     const start = new Date(startDateVal);
//     const end = new Date(endDateVal);
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);

//     const errors: any = {};

//     // בדיקה אם תאריך התחלה בעבר
//     if (start < today) {
//       errors.startDateInPast = true;
//     }

//     // בדיקה אם תאריך סיום בעבר
//     if (end < today) {
//       errors.endDateInPast = true;
//     }

//     // בדיקה אם סיום לפני התחלה
//     if (end < start) {
//       errors.endDateBeforeStart = true;
//     }

//     // בדיקה אם אותם תאריכים
//     if (end.getTime() === start.getTime()) {
//       errors.sameDate = true;
//     }

//     return Object.keys(errors).length > 0 ? errors : null;
//   }

//   onSubmit() {
//     console.log('ניסיון שליחת טופס');
    
//     if (this.form.valid) {
//       // יצירת אובייקט הטיול החדש מהערכים בטופס
//       const newTrip: Trip = {
//         id: '', // ה-ID בדרך כלל נוצר בשרת או דרך שירות ה-ID
//         name: this.form.value.name || '',
//         destination: this.form.value.destination || '',
//         startDate: this.form.value.startDate || '',
//         endDate: this.form.value.endDate || '',
//         price: Number(this.form.value.price) || 0,
//         description: this.form.value.description || '',
//         image: this.form.value.image || ''
//       };

//       console.log('שולח טיול חדש:', newTrip);

//       this.tripService.addTrip(newTrip).subscribe({
//         next: (response) => {
//           console.log('הטיול נוסף בהצלחה:', response);
//           alert('הטיול נשמר בהצלחה!');
//           this.router.navigate(['/home/all-trips']);
//         },
//         error: (err) => {
//           console.error('שגיאה בהוספת טיול:', err);
//           alert('חלה שגיאה בשמירת הטיול.');
//         }
//       });
//     } else {
//       console.log('הטופס אינו תקין');
//       // סימון כל השדות כ"נגועים" כדי להציג את השגיאות ב-HTML
//       this.form.markAllAsTouched();
//     }
//   }
// }