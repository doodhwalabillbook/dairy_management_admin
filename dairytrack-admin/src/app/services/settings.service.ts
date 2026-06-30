import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SystemSetting } from '../models/models';

@Injectable({ providedIn: 'root' })
export class SettingsService {

  private apiUrl = environment.apiUrl;

  private mockSettings: SystemSetting[] = [
    {
      id: 'setting-uuid-1',
      settingKey: 'SUBSCRIPTION_GRACE_PERIOD_DAYS',
      settingValue: '7',
      description: 'Number of grace period days for an expired subscription'
    },
    {
      id: 'setting-uuid-2',
      settingKey: 'SMS_ALERT_NOTIFICATIONS_ENABLED',
      settingValue: 'true',
      description: 'Global toggle to enable SMS dispatch'
    }
  ];

  constructor(private http: HttpClient) {}

  getSettings(): Observable<{ success: boolean; data: SystemSetting[] }> {
    return this.http.get<{ success: boolean; data: SystemSetting[] }>(`${this.apiUrl}/api/admin/settings`).pipe(
      catchError(err => {
        console.warn('Failed to load system settings, using mock data.', err);
        return of({ success: true, data: this.mockSettings });
      })
    );
  }

  updateSetting(settingKey: string, settingValue: string): Observable<{ success: boolean; message: string }> {
    return this.http.put<{ success: boolean; message: string }>(`${this.apiUrl}/api/admin/settings`, {
      settingKey,
      settingValue
    });
  }
}
