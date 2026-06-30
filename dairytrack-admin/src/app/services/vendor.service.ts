import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Vendor } from '../models/models';

@Injectable({ providedIn: 'root' })
export class VendorService {

  private apiUrl = environment.apiUrl;

  private mockVendors: Vendor[] = [
    {
      id: '1',
      name: 'Ramesh Dairy',
      address: 'Malviya Nagar, Jaipur',
      mobileNumber: '+91 98765 43210',
      status: 'ACTIVE',
      createdAt: '2025-01-15T08:30:00Z',
      joinDate: '2025-01-15T08:30:00Z',
      lastActive: '2026-06-14T18:00:00Z',
      customerCount: 120,
      _count: { customers: 120 },
      subscriptions: [
        { plan: 'Annual Premium Plan', status: 'Active' },
        { plan: 'Monthly Trial Plan', status: 'Expired' }
      ]
    },
    {
      id: '2',
      name: 'Krishna Milk Parlour',
      address: 'Vaishali Nagar, Jaipur',
      mobileNumber: '+91 87654 32109',
      status: 'ACTIVE',
      createdAt: '2026-05-20T10:00:00Z',
      joinDate: '2026-05-20T10:00:00Z',
      lastActive: '2026-06-13T17:45:00Z',
      customerCount: 45,
      _count: { customers: 45 },
      subscriptions: [
        { plan: 'Monthly Trial Plan', status: 'Active' }
      ]
    },
    {
      id: '3',
      name: 'Shree Balaji Dairy',
      address: 'Mansarovar, Jaipur',
      mobileNumber: '+91 76543 21098',
      status: 'INACTIVE',
      createdAt: '2025-06-10T09:15:00Z',
      joinDate: '2025-06-10T09:15:00Z',
      lastActive: '2026-05-30T12:00:00Z',
      customerCount: 85,
      _count: { customers: 85 },
      subscriptions: [
        { plan: 'Quarterly Basic Plan', status: 'Expired' }
      ]
    },
    {
      id: '4',
      name: 'Verka Dairy Point',
      address: 'Sector 17, Chandigarh',
      mobileNumber: '+91 95432 10987',
      status: 'ACTIVE',
      createdAt: '2024-11-01T07:00:00Z',
      joinDate: '2024-11-01T07:00:00Z',
      lastActive: '2026-06-14T16:30:00Z',
      customerCount: 310,
      _count: { customers: 310 },
      subscriptions: [
        { plan: 'Annual Premium Plan', status: 'Active' }
      ]
    },
    {
      id: '5',
      name: 'Sudha Milk Centre',
      address: 'Boring Road, Patna',
      mobileNumber: '+91 94321 09876',
      status: 'INACTIVE',
      createdAt: '2025-09-05T11:45:00Z',
      joinDate: '2025-09-05T11:45:00Z',
      lastActive: '2026-04-15T09:00:00Z',
      customerCount: 62,
      _count: { customers: 62 },
      subscriptions: [
        { plan: 'Monthly Standard Plan', status: 'Expired' }
      ]
    }
  ];

  constructor(private http: HttpClient) {}

  registerVendorUnderCompany(payload: {
    companyId: string;
    name: string;
    mobileNumber: string;
    pin: string;
    phone?: string;
    email?: string;
    address?: string;
  }): Observable<{ success: boolean; data: Vendor }> {
    return this.http.post<{ success: boolean; data: Vendor }>(`${this.apiUrl}/api/v1/companies/vendors`, payload);
  }

  registerVendorGlobally(payload: {
    name: string;
    mobileNumber: string;
    pin: string;
    address?: string;
  }): Observable<{ success: boolean; data: Vendor; message?: string }> {
    return this.http.post<{ success: boolean; data: Vendor; message?: string }>(`${this.apiUrl}/api/v1/admin/vendors/registration`, payload);
  }

  listVendors(params?: {
    page?: number;
    size?: number;
    search?: string;
    status?: string;
    mobileNumber?: string;
  }): Observable<{ success: boolean; data: { vendors: Vendor[]; total: number } }> {
    const httpParams: any = {};
    if (params) {
      if (params.page !== undefined) httpParams.page = params.page.toString();
      if (params.size !== undefined) httpParams.size = params.size.toString();
      if (params.search) httpParams.search = params.search;
      if (params.status) httpParams.status = params.status;
      if (params.mobileNumber) httpParams.mobileNumber = params.mobileNumber;
    }

    return this.http.get<any>(`${this.apiUrl}/api/v1/admin/vendors`, {
      params: httpParams
    }).pipe(
      map(res => {
        let vendorsList: Vendor[] = [];
        let totalCount = 0;
        if (res) {
          if (Array.isArray(res.data)) {
            vendorsList = res.data;
            totalCount = res.pagination?.totalRecords || res.data.length;
          } else if (res.data && Array.isArray(res.data.vendors)) {
            vendorsList = res.data.vendors;
            totalCount = res.data.total !== undefined ? res.data.total : vendorsList.length;
          } else if (res && Array.isArray(res.vendors)) {
            vendorsList = res.vendors;
            totalCount = res.total !== undefined ? res.total : vendorsList.length;
          } else if (Array.isArray(res)) {
            vendorsList = res;
            totalCount = res.length;
          }
        }
        return {
          success: res && res.success !== false,
          data: {
            vendors: vendorsList,
            total: totalCount
          }
        };
      }),
      catchError(err => {
        console.warn('Failed to load vendors list, using mock data.', err);
        
        // Local filtering logic to make the mock UI match filters!
        let filtered = [...this.mockVendors];
        if (params) {
          if (params.search) {
            const q = params.search.toLowerCase();
            filtered = filtered.filter(v => v.name.toLowerCase().includes(q) || (v.address && v.address.toLowerCase().includes(q)));
          }
          if (params.status) {
            filtered = filtered.filter(v => v.status === params.status);
          }
          if (params.mobileNumber) {
            filtered = filtered.filter(v => v.mobileNumber.includes(params.mobileNumber!));
          }
        }
        return of({
          success: true,
          data: {
            vendors: filtered,
            total: filtered.length
          }
        });
      })
    );
  }

  getVendor(id: string): Observable<{ success: boolean; data: Vendor }> {
    return this.http.get<any>(`${this.apiUrl}/api/v1/admin/vendors/${id}`).pipe(
      map(res => {
        return {
          success: res && res.data ? true : false,
          data: res && res.data ? res.data : res
        };
      }),
      catchError(err => {
        console.warn(`Failed to get vendor details for ${id}, using mock data.`, err);
        const match = this.mockVendors.find(v => v.id === id) || this.mockVendors[0];
        return of({ success: true, data: match });
      })
    );
  }

  updateVendor(id: string, details: Partial<Vendor>): Observable<{ success: boolean; data: Vendor; message?: string }> {
    return this.http.put<any>(`${this.apiUrl}/api/v1/admin/vendors/${id}`, details).pipe(
      map(res => ({
        success: res && res.data ? true : false,
        data: res && res.data ? res.data : res,
        message: res?.message
      }))
    );
  }

  toggleVendorStatus(id: string, status: 'ACTIVE' | 'INACTIVE'): Observable<{ success: boolean; data: Vendor; message?: string }> {
    return this.http.patch<any>(`${this.apiUrl}/api/v1/admin/vendors/${id}/status`, { status }).pipe(
      map(res => ({
        success: res && res.data ? true : false,
        data: res && res.data ? res.data : res,
        message: res?.message
      }))
    );
  }

  deactivateVendor(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<any>(`${this.apiUrl}/api/v1/admin/vendors/${id}`).pipe(
      map(res => ({
        success: res && res.message ? true : false,
        message: res?.message || 'Vendor deactivated successfully'
      }))
    );
  }

  resetVendorPin(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.post<any>(`${this.apiUrl}/api/v1/admin/vendors/${id}/reset-pin`, {}).pipe(
      map(res => ({
        success: res && res.message ? true : false,
        message: res?.message || 'PIN reset successfully'
      }))
    );
  }
}
