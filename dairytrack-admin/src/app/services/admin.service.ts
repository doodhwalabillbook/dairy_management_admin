import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { VendorService } from './vendor.service';
import { Vendor, DashboardResponse } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AdminService {

  private apiUrl = environment.apiUrl;

  // Local fallback dataset matching the dashboard schema
  private mockStats = {
    totalCompanies: 4,
    totalVendors: 5,
    totalCustomers: 128,
    activeSubscriptions: 35,
    monthRevenue: 1225.00,
    newSignups: 4,
    revenueTrend: [
      { month: 'Jan', revenue: 100000 },
      { month: 'Feb', revenue: 110000 },
      { month: 'Mar', revenue: 115000 },
      { month: 'Apr', revenue: 120000 },
      { month: 'May', revenue: 121000 },
      { month: 'Jun', revenue: 122500 }
    ]
  };

  constructor(
    private http: HttpClient,
    private vendorService: VendorService
  ) {}

  // Backward compatibility: delegate vendor calls to VendorService
  getVendors(): Observable<Vendor[]> {
    return this.vendorService.listVendors().pipe(
      map(res => res.data.vendors)
    );
  }

  getVendor(id: string): Observable<Vendor | undefined> {
    return this.vendorService.getVendor(id).pipe(
      map(res => res.data)
    );
  }

  // Dashboard API call (GET /api/admin/dashboard)
  getDashboardStats(): Observable<any> {
    return this.http.get<DashboardResponse>(`${this.apiUrl}/api/admin/dashboard`).pipe(
      map(res => {
        // Map backend statistics format into component expected format
        const data = res.data;
        return {
          totalCompanies: data.counters.totalCompanies,
          totalVendors: data.counters.totalVendors,
          totalCustomers: data.counters.totalCustomers,
          activeSubscriptions: data.subscriptions.active,
          monthRevenue: data.financials.totalRevenue,
          newSignups: data.counters.pendingSubscriptionRequests,
          revenueTrend: this.mockStats.revenueTrend // fall back for visual graph trend
        };
      }),
      catchError(err => {
        console.warn('Failed to load dashboard stats from server, using local fallback.', err);
        return of(this.mockStats);
      })
    );
  }
}