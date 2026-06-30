import { Component, signal, OnInit } from '@angular/core';
import { RouterOutlet, RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth.service';
import { NotificationService } from './services/notification.service';
import { AdminUser } from './models/models';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('dairytrack-admin');
  adminProfile = signal<AdminUser | null>(null);
  showProfileModal = signal<boolean>(false);

  constructor(
    public router: Router,
    private auth: AuthService,
    public notification: NotificationService
  ) {}

  ngOnInit() {
    this.loadProfile();
  }

  loadProfile() {
    this.auth.user$.subscribe({
      next: (user) => {
        this.adminProfile.set(user);
      },
      error: (err) => {
        console.error('Error fetching admin profile', err);
      }
    });
  }

  isAuthPage(): boolean {
    // If the URL matches the login page, we hide the main dashboard shell layout
    return this.router.url.includes('/login') || this.router.url === '/';
  }

  openProfileModal(event: Event) {
    event.stopPropagation();
    // Refresh profile on open
    this.loadProfile();
    this.showProfileModal.set(true);
  }

  closeProfileModal() {
    this.showProfileModal.set(false);
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
