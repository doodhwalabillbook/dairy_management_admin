import { Routes } from '@angular/router';

{
  path: 'admin',
  canActivate: [adminGuard],
  children: [
    { path: 'dashboard', component: AdminDashboardComponent },
    { path: 'vendors', component: VendorListComponent },
    { path: 'vendor/:id', component: VendorDetailComponent }
  ]
}

if(user.role === 'admin'){
   this.router.navigate(['/admin/dashboard']);
}else{
   this.router.navigate(['/dashboard']);
}

export const routes: Routes = [];

