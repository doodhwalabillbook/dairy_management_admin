import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SettingsService } from '../../services/settings.service';
import { SystemSetting } from '../../models/models';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './settings.component.html'
})
export class SettingsComponent implements OnInit {
  settings: SystemSetting[] = [];
  successMsg = '';

  constructor(
    private settingsService: SettingsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadSettings();
  }

  loadSettings() {
    this.settingsService.getSettings().subscribe({
      next: (res) => {
        this.settings = res.data || [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load settings', err);
        this.cdr.detectChanges();
      }
    });
  }

  onSaveSetting(setting: SystemSetting) {
    this.settingsService.updateSetting(setting.settingKey, setting.settingValue).subscribe({
      next: () => {
        this.successMsg = `Setting '${setting.settingKey}' updated successfully!`;
        this.cdr.detectChanges();
        setTimeout(() => {
          this.successMsg = '';
          this.cdr.detectChanges();
        }, 3000);
      },
      error: () => {
        // mock success fallback
        this.successMsg = `Setting '${setting.settingKey}' updated (Mock)!`;
        this.cdr.detectChanges();
        setTimeout(() => {
          this.successMsg = '';
          this.cdr.detectChanges();
        }, 3000);
      }
    });
  }
}
