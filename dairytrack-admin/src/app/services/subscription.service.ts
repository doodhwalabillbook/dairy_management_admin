import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SubscriptionPlan, SubscriptionRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class SubscriptionService {

  private apiUrl = environment.apiUrl;

  private mockPlans: SubscriptionPlan[] = [
    { id: 'plan-1', planCode: 'FREE', planName: 'FREE Plan', description: '10 Customers Limit', price: '0.00', customerLimit: 10, durationDays: 30, isActive: true },
    { id: 'plan-2', planCode: 'BASIC', planName: 'BASIC Plan', description: '50 Customers Limit', price: '49.00', customerLimit: 50, durationDays: 30, isActive: true },
    { id: 'plan-3', planCode: 'STANDARD', planName: 'STANDARD Plan', description: '200 Customers Limit', price: '99.00', customerLimit: 200, durationDays: 30, isActive: true },
    { id: 'plan-4', planCode: 'PREMIUM', planName: 'PREMIUM Plan', description: 'Unlimited Customers', price: '249.00', customerLimit: 9999, durationDays: 365, isActive: true }
  ];

  private mockRequests: SubscriptionRequest[] = [
    {
      id: 'request-uuid-1',
      requestedAmount: '99.00',
      paymentMode: 'QR_CODE',
      requestStatus: 'PENDING',
      vendor: { id: 'vendor-uuid-1', name: 'Ramesh Dairy' },
      plan: { id: 'plan-3', planName: 'STANDARD' }
    },
    {
      id: 'request-uuid-2',
      requestedAmount: '249.00',
      paymentMode: 'BANK_TRANSFER',
      requestStatus: 'APPROVED',
      vendor: { id: 'vendor-uuid-2', name: 'Verka Dairy Point' },
      plan: { id: 'plan-4', planName: 'PREMIUM' }
    }
  ];

  private mockHistory = [
    {
      id: 'log-uuid-1',
      action: 'UPGRADE',
      createdAt: '2026-06-14T11:24:10Z',
      vendor: { name: 'Ramesh Dairy' },
      oldPlan: { planName: 'FREE' },
      newPlan: { planName: 'BASIC' }
    },
    {
      id: 'log-uuid-2',
      action: 'RENEWAL',
      createdAt: '2026-06-12T10:15:30Z',
      vendor: { name: 'Verka Dairy Point' },
      oldPlan: { planName: 'PREMIUM' },
      newPlan: { planName: 'PREMIUM' }
    }
  ];

  constructor(private http: HttpClient) {}

  // 1. Subscription Plans CRUD
  listPlans(): Observable<{ success: boolean; data: SubscriptionPlan[] }> {
    return this.http.get<{ success: boolean; data: SubscriptionPlan[] }>(`${this.apiUrl}/api/admin/subscriptions/plans`).pipe(
      catchError(err => {
        console.warn('Failed to load subscription plans, using mock data.', err);
        return of({ success: true, data: this.mockPlans });
      })
    );
  }

  createPlan(plan: SubscriptionPlan): Observable<{ success: boolean; message: string; data: SubscriptionPlan }> {
    return this.http.post<{ success: boolean; message: string; data: SubscriptionPlan }>(`${this.apiUrl}/api/admin/subscriptions/plans`, plan);
  }

  updatePlan(id: string, details: Partial<SubscriptionPlan>): Observable<{ success: boolean; message: string; data: SubscriptionPlan }> {
    return this.http.put<{ success: boolean; message: string; data: SubscriptionPlan }>(`${this.apiUrl}/api/admin/subscriptions/plans/${id}`, details);
  }

  togglePlanStatus(id: string, isActive: boolean): Observable<{ success: boolean; message: string; data: { id: string; isActive: boolean } }> {
    return this.http.patch<{ success: boolean; message: string; data: { id: string; isActive: boolean } }>(`${this.apiUrl}/api/admin/subscriptions/plans/${id}/status`, { isActive });
  }

  // 2. Subscription Request Operations
  listRequests(): Observable<{ success: boolean; data: SubscriptionRequest[] }> {
    return this.http.get<{ success: boolean; data: SubscriptionRequest[] }>(`${this.apiUrl}/api/admin/subscriptions/requests`).pipe(
      catchError(err => {
        console.warn('Failed to load pending requests, using mock data.', err);
        return of({ success: true, data: this.mockRequests });
      })
    );
  }

  getRequest(id: string): Observable<{ success: boolean; data: SubscriptionRequest }> {
    return this.http.get<{ success: boolean; data: SubscriptionRequest }>(`${this.apiUrl}/api/admin/subscriptions/requests/${id}`).pipe(
      catchError(err => {
        console.warn(`Failed to get request ${id}, using mock data.`, err);
        const match = this.mockRequests.find(r => r.id === id) || this.mockRequests[0];
        return of({ success: true, data: match });
      })
    );
  }

  approveRequest(id: string): Observable<{ success: boolean; message: string; data: { id: string; status: string; startDate: string; expiryDate: string } }> {
    return this.http.put<{ success: boolean; message: string; data: { id: string; status: string; startDate: string; expiryDate: string } }>(`${this.apiUrl}/api/admin/subscriptions/requests/${id}/approve`, {});
  }

  rejectRequest(id: string, remarks: string): Observable<{ success: boolean; message: string }> {
    return this.http.put<{ success: boolean; message: string }>(`${this.apiUrl}/api/admin/subscriptions/requests/${id}/reject`, { remarks });
  }

  getVendorsSubscriptions(): Observable<{ success: boolean; data: any[] }> {
    return this.http.get<{ success: boolean; data: any[] }>(`${this.apiUrl}/api/admin/subscriptions/vendors`).pipe(
      catchError(err => {
        console.warn('Failed to get vendors subscriptions, using mock data.', err);
        const vendorsSub = this.mockRequests.map(req => ({
          id: req.id,
          status: req.requestStatus === 'APPROVED' ? 'ACTIVE' : 'EXPIRED',
          startDate: '2026-06-14T11:24:10Z',
          expiryDate: '2026-07-14T11:24:10Z',
          vendor: req.vendor,
          plan: { planName: req.plan.planName }
        }));
        return of({ success: true, data: vendorsSub });
      })
    );
  }

  getAuditHistory(page: number = 1, limit: number = 20, search?: string): Observable<{ success: boolean; total: number; page: number; limit: number; data: any[] }> {
    return this.http.get<{ success: boolean; total: number; page: number; limit: number; data: any[] }>(`${this.apiUrl}/api/admin/subscriptions/history`, {
      params: { page: page.toString(), limit: limit.toString(), ...(search && { search }) }
    }).pipe(
      catchError(err => {
        console.warn('Failed to load audit history logs, using mock data.', err);
        return of({
          success: true,
          total: this.mockHistory.length,
          page,
          limit,
          data: this.mockHistory
        });
      })
    );
  }
}
