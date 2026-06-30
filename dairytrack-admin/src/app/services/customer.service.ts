import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Customer } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CustomerService {

  private apiUrl = environment.apiUrl;

  private mockCustomers: Customer[] = [
    { id: 'cust-1', name: 'Ramesh Kumar', phone: '9876543210', address: '123 Street, Downtown', isActive: true, area: { name: 'Downtown' } },
    { id: 'cust-2', name: 'Sanjay Patel', phone: '7654321098', address: '456 Lane, Downtown', isActive: true, area: { name: 'Downtown' } },
    { id: 'cust-3', name: 'Gopal Sharma', phone: '8765432109', address: '789 Ave, West End', isActive: true, area: { name: 'West End' } },
    { id: 'cust-4', name: 'Sunita Devi', phone: '9543210987', address: 'Plot 42, Sector 17', isActive: false, area: { name: 'Sector 17' } }
  ];

  constructor(private http: HttpClient) {}

  listCustomers(params?: {
    page?: number;
    limit?: number;
    vendorId?: string;
    areaId?: string;
    isActive?: boolean;
  }): Observable<{ success: boolean; total: number; page: number; limit: number; data: Customer[] }> {
    const httpParams: any = {};
    if (params) {
      if (params.page !== undefined) httpParams.page = params.page.toString();
      if (params.limit !== undefined) httpParams.limit = params.limit.toString();
      if (params.vendorId) httpParams.vendorId = params.vendorId;
      if (params.areaId) httpParams.areaId = params.areaId;
      if (params.isActive !== undefined) httpParams.isActive = params.isActive.toString();
    }

    return this.http.get<{ success: boolean; total: number; page: number; limit: number; data: Customer[] }>(`${this.apiUrl}/api/v1/customers`, {
      params: httpParams
    }).pipe(
      catchError(err => {
        console.warn('Failed to load customers list, using mock data.', err);
        let filtered = [...this.mockCustomers];
        if (params && params.isActive !== undefined) {
          filtered = filtered.filter(c => c.isActive === params.isActive);
        }
        return of({
          success: true,
          total: filtered.length,
          page: params?.page || 1,
          limit: params?.limit || 10,
          data: filtered
        });
      })
    );
  }
}
