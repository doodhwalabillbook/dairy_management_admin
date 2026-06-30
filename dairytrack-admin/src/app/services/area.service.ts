import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Area, Customer } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AreaService {

  private apiUrl = environment.apiUrl;

  private mockAreas: Area[] = [
    { id: 'area-uuid-1', name: 'Downtown', description: 'City center deliveries', status: 'ACTIVE' },
    { id: 'area-uuid-2', name: 'West End', description: 'Western suburbs routing', status: 'ACTIVE' },
    { id: 'area-uuid-3', name: 'Sector 5', description: 'Commercial sector distribution', status: 'INACTIVE' }
  ];

  private mockAreaCustomers: Record<string, Customer[]> = {
    'area-uuid-1': [
      { id: 'cust-1', name: 'Ramesh Kumar', phone: '9876543210', address: '123 Street, Downtown', isActive: true, area: { name: 'Downtown' } },
      { id: 'cust-2', name: 'Sanjay Patel', phone: '7654321098', address: '456 Lane, Downtown', isActive: true, area: { name: 'Downtown' } }
    ],
    'area-uuid-2': [
      { id: 'cust-3', name: 'Gopal Sharma', phone: '8765432109', address: '789 Ave, West End', isActive: true, area: { name: 'West End' } }
    ]
  };

  constructor(private http: HttpClient) {}

  createArea(area: Area): Observable<{ success: boolean; data: Area }> {
    return this.http.post<{ success: boolean; data: Area }>(`${this.apiUrl}/api/v1/admin/areas`, area);
  }

  listAreas(params?: {
    page?: number;
    size?: number;
    search?: string;
    status?: string;
  }): Observable<{ success: boolean; data: Area[] }> {
    const httpParams: any = {};
    if (params) {
      if (params.page !== undefined) httpParams.page = params.page.toString();
      if (params.size !== undefined) httpParams.size = params.size.toString();
      if (params.search) httpParams.search = params.search;
      if (params.status) httpParams.status = params.status;
    }

    return this.http.get<any>(`${this.apiUrl}/api/v1/admin/areas`, {
      params: httpParams
    }).pipe(
      map(res => {
        let areasList: Area[] = [];
        if (res) {
          if (Array.isArray(res.data)) {
            areasList = res.data;
          } else if (res.data && Array.isArray(res.data.areas)) {
            areasList = res.data.areas;
          } else if (Array.isArray(res.areas)) {
            areasList = res.areas;
          } else if (Array.isArray(res)) {
            areasList = res;
          }
        }
        return {
          success: res && res.success !== false,
          data: areasList
        };
      }),
      catchError(err => {
        console.warn('Failed to load areas, using mock data.', err);
        let filtered = [...this.mockAreas];
        if (params) {
          if (params.search) {
            const q = params.search.toLowerCase();
            filtered = filtered.filter(a => a.name.toLowerCase().includes(q) || a.description.toLowerCase().includes(q));
          }
          if (params.status) {
            filtered = filtered.filter(a => a.status === params.status);
          }
        }
        return of({ success: true, data: filtered });
      })
    );
  }

  getArea(id: string): Observable<{ success: boolean; data: Area }> {
    return this.http.get<{ success: boolean; data: Area }>(`${this.apiUrl}/api/v1/admin/areas/${id}`).pipe(
      catchError(err => {
        console.warn(`Failed to get area ${id}, using mock data.`, err);
        const match = this.mockAreas.find(a => a.id === id) || this.mockAreas[0];
        return of({ success: true, data: match });
      })
    );
  }

  updateArea(id: string, details: Partial<Area>): Observable<{ success: boolean; data: Area; message?: string }> {
    return this.http.put<{ success: boolean; data: Area; message?: string }>(`${this.apiUrl}/api/v1/admin/areas/${id}`, details);
  }

  deactivateArea(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/api/v1/admin/areas/${id}`);
  }

  getCustomersInArea(areaId: string): Observable<{ success: boolean; data: Customer[] }> {
    return this.http.get<{ success: boolean; data: Customer[] }>(`${this.apiUrl}/api/v1/admin/areas/${areaId}/customers`).pipe(
      catchError(err => {
        console.warn(`Failed to get customers in area ${areaId}, using mock data.`, err);
        const match = this.mockAreaCustomers[areaId] || [];
        return of({ success: true, data: match });
      })
    );
  }
}
