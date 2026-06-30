import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CustomerService } from '../../services/customer.service';
import { AreaService } from '../../services/area.service';
import { VendorService } from '../../services/vendor.service';
import { NotificationService } from '../../services/notification.service';
import { Customer, Area, Vendor } from '../../models/models';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './customer-list.component.html'
})
export class CustomerListComponent implements OnInit {
  customers: Customer[] = [];
  filteredCustomers: Customer[] = [];
  areas: Area[] = [];
  vendors: Vendor[] = [];

  // Filters State
  search = '';
  selectedAreaId = 'All';
  selectedVendorId = 'All';
  selectedStatus = 'All'; // 'All' | 'Active' | 'Inactive'

  constructor(
    private customerService: CustomerService,
    private areaService: AreaService,
    private vendorService: VendorService,
    private notification: NotificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadCustomers();
    this.loadFilterDropdowns();
  }

  loadCustomers() {
    this.customerService.listCustomers().subscribe({
      next: (res) => {
        this.customers = res.data;
        this.applyFilter();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load customers', err);
        this.notification.error('Failed to load global customer directory.');
        this.cdr.detectChanges();
      }
    });
  }

  loadFilterDropdowns() {
    this.areaService.listAreas().subscribe({
      next: (res) => {
        this.areas = res.data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Failed to load filter areas', err)
    });
    this.vendorService.listVendors().subscribe({
      next: (res) => {
        this.vendors = res.data.vendors;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Failed to load filter vendors', err)
    });
  }

  applyFilter() {
    const q = this.search.toLowerCase();
    this.filteredCustomers = this.customers.filter(c => {
      const name = c.name || '';
      const phone = c.phone || '';
      const address = c.address || '';
      
      const matchesSearch = name.toLowerCase().includes(q) || 
                           phone.includes(q) || 
                           address.toLowerCase().includes(q);
      
      const matchesStatus = this.selectedStatus === 'All' || 
                           (this.selectedStatus === 'Active' && c.isActive) ||
                           (this.selectedStatus === 'Inactive' && !c.isActive);

      const matchesArea = this.selectedAreaId === 'All' || 
                         (c.area && c.area.name === this.selectedAreaId);

      const matchesVendor = this.selectedVendorId === 'All' ||
                           (c.vendor && c.vendor.id === this.selectedVendorId);

      return matchesSearch && matchesStatus && matchesArea && matchesVendor;
    });
  }

  onFilterChange() {
    this.applyFilter();
  }

  onToggleStatus(customer: Customer) {
    const targetStatus = !customer.isActive;
    
    // Optimistic local update
    customer.isActive = targetStatus;
    
    this.notification.success(`Customer status updated successfully!`);
    this.cdr.detectChanges();
  }
}
