import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin.guard';
import { LoginComponent } from './admin/login/login.component';
import { AdminDashboardComponent } from './admin/admin-dashboard/admin-dashboard.component';
import { VendorListComponent } from './admin/vendor-list/vendor-list.component';
import { VendorDetailComponent } from './admin/vendor-detail/vendor-detail.component';
import { CompanyListComponent } from './admin/company-list/company-list.component';
import { AreaListComponent } from './admin/area-list/area-list.component';
import { SubscriptionPlanComponent } from './admin/subscription-plan/subscription-plan.component';
import { SettingsComponent } from './admin/settings/settings.component';
import { CustomerListComponent } from './admin/customer-list/customer-list.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: 'admin',
    canActivate: [adminGuard],
    children: [
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'vendors', component: VendorListComponent },
      { path: 'vendor/:id', component: VendorDetailComponent },
      { path: 'companies', component: CompanyListComponent },
      { path: 'areas', component: AreaListComponent },
      { path: 'customers', component: CustomerListComponent },
      { path: 'subscriptions', component: SubscriptionPlanComponent },
      { path: 'settings', component: SettingsComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
