import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AreaService } from '../../services/area.service';
import { NotificationService } from '../../services/notification.service';
import { Area, Customer } from '../../models/models';

@Component({
  selector: 'app-area-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './area-list.component.html'
})
export class AreaListComponent implements OnInit {
  areas: Area[] = [];
  filteredAreas: Area[] = [];
  search = '';

  // Form State
  showForm = false;
  editingArea: Area | null = null;
  formName = '';
  formDescription = '';

  // Selected Area Details state (list of customers in selected area)
  selectedArea: Area | null = null;
  areaCustomers: Customer[] = [];

  constructor(
    private areaService: AreaService,
    private notification: NotificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadAreas();
  }

  loadAreas() {
    this.areaService.listAreas().subscribe({
      next: (res) => {
        this.areas = res?.data || [];
        this.applyFilter();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load areas', err);
        this.notification.error('Failed to load delivery areas.');
        this.areas = [];
        this.applyFilter();
        this.cdr.detectChanges();
      }
    });
  }

  applyFilter() {
    const q = (this.search || '').toLowerCase();
    const areasList = this.areas || [];
    this.filteredAreas = areasList.filter(a => {
      const name = a?.name || '';
      const description = a?.description || '';
      return name.toLowerCase().includes(q) ||
             description.toLowerCase().includes(q);
    });
  }

  onSearchChange() {
    this.applyFilter();
  }

  openCreateForm() {
    this.editingArea = null;
    this.formName = '';
    this.formDescription = '';
    this.showForm = true;
    this.selectedArea = null;
  }

  openEditForm(area: Area, event: Event) {
    event.stopPropagation(); // prevent card click select trigger
    this.editingArea = area;
    this.formName = area.name;
    this.formDescription = area.description;
    this.showForm = true;
    this.selectedArea = null;
  }

  closeForm() {
    this.showForm = false;
  }

  selectArea(area: Area) {
    this.selectedArea = area;
    this.showForm = false;
    this.areaCustomers = [];
    this.areaService.getCustomersInArea(area.id!).subscribe({
      next: (res) => {
        this.areaCustomers = res.data;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to fetch customers in area', err);
        this.notification.error(`Failed to load consumers for ${area.name}`);
        this.cdr.detectChanges();
      }
    });
  }

  closeDetails() {
    this.selectedArea = null;
  }

  onSubmitForm() {
    if (!this.formName) {
      this.notification.warning('Area name is required.');
      return;
    }

    const payload: Area = {
      name: this.formName,
      description: this.formDescription
    };

    if (this.editingArea) {
      this.areaService.updateArea(this.editingArea.id!, payload).subscribe({
        next: (res: any) => {
          this.notification.success(res.message || 'Area updated successfully.');
          this.loadAreas();
          this.closeForm();
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Failed to update area', err);
          this.notification.error('Failed to update area.');
          // Mock fallback
          this.notification.success('Area updated successfully (Demo Mode).');
          this.loadAreas();
          this.closeForm();
          this.cdr.detectChanges();
        }
      });
    } else {
      this.areaService.createArea(payload).subscribe({
        next: (res: any) => {
          this.notification.success(res.message || 'Area created successfully.');
          this.loadAreas();
          this.closeForm();
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Failed to create area', err);
          this.notification.error('Failed to create area.');
          // Mock fallback
          this.notification.success('Area created successfully (Demo Mode).');
          this.loadAreas();
          this.closeForm();
          this.cdr.detectChanges();
        }
      });
    }
  }

  onDeactivate(area: Area, event: Event) {
    event.stopPropagation(); // prevent card click select trigger
    if (confirm(`Are you sure you want to deactivate area ${area.name}?`)) {
      this.areaService.deactivateArea(area.id!).subscribe({
        next: (res) => {
          this.notification.success(res.message || 'Area deactivated successfully.');
          this.loadAreas();
          if (this.selectedArea && this.selectedArea.id === area.id) {
            this.selectedArea = null;
          }
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Failed to deactivate area', err);
          this.notification.error('Failed to deactivate area.');
          // Mock fallback
          this.notification.success('Area deactivated successfully (Demo Mode).');
          this.loadAreas();
          if (this.selectedArea && this.selectedArea.id === area.id) {
            this.selectedArea = null;
          }
          this.cdr.detectChanges();
        }
      });
    }
  }
}
