import { Injectable, signal } from '@angular/core';

export interface Notification {
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  currentNotification = signal<Notification | null>(null);

  show(message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info', duration = 4000) {
    this.currentNotification.set({ message, type, duration });
    
    // Auto-clear
    setTimeout(() => {
      const current = this.currentNotification();
      if (current && current.message === message && current.type === type) {
        this.clear();
      }
    }, duration);
  }

  success(message: string, duration?: number) {
    this.show(message, 'success', duration);
  }

  error(message: string, duration?: number) {
    this.show(message, 'error', duration);
  }

  warning(message: string, duration?: number) {
    this.show(message, 'warning', duration);
  }

  info(message: string, duration?: number) {
    this.show(message, 'info', duration);
  }

  clear() {
    this.currentNotification.set(null);
  }
}
