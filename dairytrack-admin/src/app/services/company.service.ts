import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Company } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CompanyService {

  private apiUrl = environment.apiUrl;

  private mockCompanies: Company[] = [
    {
      id: 'company-uuid-1',
      name: 'Cooperatives Dairy Group',
      city: 'Mumbai',
      state: 'Maharashtra',
      address: '456 Dairy Blvd',
      email: 'coop@dairy.com',
      phone: '9876543210',
      gstin: '27AAAAA1111A1Z1',
      isActive: true,
      _count: { vendors: 3 },
      vendors: [
        { id: 'vendor-uuid-1', name: 'Vendor Branch A', mobileNumber: '9876543210' },
        { id: 'vendor-uuid-2', name: 'Vendor Branch B', mobileNumber: '9876543211' }
      ]
    },
    {
      id: 'company-uuid-2',
      name: 'Mother Organic Farms',
      city: 'Noida',
      state: 'Uttar Pradesh',
      address: '789 Farm Lane',
      email: 'info@motherorganic.com',
      phone: '9123456789',
      gstin: '09BBBBB2222B2Y2',
      isActive: true,
      _count: { vendors: 1 },
      vendors: [
        { id: 'vendor-uuid-3', name: 'Independent Vendor Branch', mobileNumber: '9123456789' }
      ]
    }
  ];

  constructor(private http: HttpClient) {}

  createCompany(company: Company): Observable<{ success: boolean; data: Company }> {
    return this.http.post<{ success: boolean; data: Company }>(`${this.apiUrl}/api/v1/companies`, company);
  }

  listCompanies(page: number = 1, limit: number = 10): Observable<{ success: boolean; data: Company[] }> {
    return this.http.get<{ success: boolean; data: Company[] }>(`${this.apiUrl}/api/v1/companies`, {
      params: { page: page.toString(), limit: limit.toString() }
    }).pipe(
      catchError(err => {
        console.warn('Failed to load companies, using mock data.', err);
        return of({ success: true, data: this.mockCompanies });
      })
    );
  }

  getCompany(id: string): Observable<{ success: boolean; data: Company }> {
    return this.http.get<{ success: boolean; data: Company }>(`${this.apiUrl}/api/v1/companies/${id}`).pipe(
      catchError(err => {
        console.warn(`Failed to load company ${id}, using mock data.`, err);
        const match = this.mockCompanies.find(c => c.id === id) || this.mockCompanies[0];
        return of({ success: true, data: match });
      })
    );
  }

  updateCompany(id: string, details: Partial<Company>): Observable<{ success: boolean; data: Company; message?: string }> {
    return this.http.put<{ success: boolean; data: Company; message?: string }>(`${this.apiUrl}/api/v1/companies/${id}`, details);
  }

  deactivateCompany(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/api/v1/companies/${id}`);
  }
}
