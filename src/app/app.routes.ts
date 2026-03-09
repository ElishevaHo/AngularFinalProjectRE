

import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { AllTrips } from './components/all-trips/all-trips';
import { Home } from './components/home/home';  
import { MyTrips } from './components/my-trips/my-trips';
import { TripDetails } from './components/trip-details/trip-details';
import { AddTrip } from './components/add-trip/add-trip';
import { UpdateTrip } from './components/update-trip/update-trip';


export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { 
    path: 'home', 
    component: Home, 
    children: [
      { path: '', redirectTo: 'all-trips', pathMatch: 'full' }, // ברירת מחדל: הצגת כל הטיולים
      { path: 'all-trips', component: AllTrips },
      { path: 'my-trips', component: MyTrips },
      { path: 'trip/:id', component: TripDetails },// דף פרטי טיול
      { path: 'add-trip', component: AddTrip },
      { path: 'update-trip/:id', component: UpdateTrip }
    ]
  }
];