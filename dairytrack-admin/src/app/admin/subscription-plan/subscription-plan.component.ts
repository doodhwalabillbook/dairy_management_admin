import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SubscriptionService } from '../../services/subscription.service';
import { NotificationService } from '../../services/notification.service';
import { SubscriptionPlan, SubscriptionRequest } from '../../models/models';

@Component({
  selector: 'app-subscription-plan',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './subscription-plan.component.html'
})
export class SubscriptionPlanComponent implements OnInit {
  plans: SubscriptionPlan[] = [];
  requests: SubscriptionRequest[] = [];
  audits: any[] = [];
  vendorSubscriptions: any[] = [];

  // Form State
  showForm = false;
  editingPlan: SubscriptionPlan | null = null;
  formPlanCode = '';
  formPlanName = '';
  formDescription = '';
  formPrice = 0;
  formCustomerLimit = 50;
  formDurationDays = 30;

  constructor(
    private subService: SubscriptionService,
    private notification: NotificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadPlans();
    this.loadRequests();
    this.loadAuditHistory();
    this.loadVendorSubscriptions();
  }

  loadPlans() {
    this.subService.listPlans().subscribe({
      next: (res) => {
        this.plans = res.data || [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load plans', err);
        this.notification.error('Failed to load subscription plans.');
        this.cdr.detectChanges();
      }
    });
  }

  loadRequests() {
    this.subService.listRequests().subscribe({
      next: (res) => {
        this.requests = res.data ? res.data.filter(r => r.requestStatus === 'PENDING') : [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load requests', err);
        this.notification.error('Failed to load pending upgrade requests.');
        this.cdr.detectChanges();
      }
    });
  }

  loadAuditHistory() {
    this.subService.getAuditHistory().subscribe({
      next: (res) => {
        this.audits = res.data || [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load audits', err);
        this.cdr.detectChanges();
      }
    });
  }

  openCreateForm() {
    this.editingPlan = null;
    this.formPlanCode = '';
    this.formPlanName = '';
    this.formDescription = '';
    this.formPrice = 0;
    this.formCustomerLimit = 50;
    this.formDurationDays = 30;
    this.showForm = true;
    this.cdr.detectChanges();
  }

  openEditForm(plan: SubscriptionPlan) {
    this.editingPlan = plan;
    this.formPlanCode = plan.planCode;
    this.formPlanName = plan.planName;
    this.formDescription = plan.description;
    this.formPrice = typeof plan.price === 'string' ? parseFloat(plan.price) : plan.price;
    this.formCustomerLimit = plan.customerLimit;
    this.formDurationDays = plan.durationDays;
    this.showForm = true;
    this.cdr.detectChanges();
  }

  closeForm() {
    this.showForm = false;
    this.cdr.detectChanges();
  }

  onSubmitForm() {
    if (!this.formPlanCode || !this.formPlanName) {
      this.notification.warning('Plan Code and Plan Name are required.');
      return;
    }

    const payload: SubscriptionPlan = {
      planCode: this.formPlanCode,
      planName: this.formPlanName,
      description: this.formDescription,
      price: this.formPrice,
      customerLimit: this.formCustomerLimit,
      durationDays: this.formDurationDays
    };

    if (this.editingPlan) {
      this.subService.updatePlan(this.editingPlan.id!, payload).subscribe({
        next: (res) => {
          this.notification.success(res.message || 'Subscription plan updated successfully!');
          this.loadPlans();
          this.closeForm();
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Failed to update plan', err);
          this.notification.error('Failed to update subscription plan.');
          this.loadPlans();
          this.closeForm();
          this.cdr.detectChanges();
        }
      });
    } else {
      this.subService.createPlan(payload).subscribe({
        next: (res) => {
          this.notification.success(res.message || 'Subscription plan created successfully!');
          this.loadPlans();
          this.closeForm();
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Failed to create plan', err);
          this.notification.error('Failed to create subscription plan.');
          this.loadPlans();
          this.closeForm();
          this.cdr.detectChanges();
        }
      });
    }
  }

  onToggleStatus(plan: SubscriptionPlan) {
    const nextStatus = !plan.isActive;
    this.subService.togglePlanStatus(plan.id!, nextStatus).subscribe({
      next: (res) => {
        this.notification.success(`Plan status updated successfully.`);
        this.loadPlans();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to toggle plan status', err);
        this.notification.error('Failed to change subscription plan status.');
        this.loadPlans();
        this.cdr.detectChanges();
      }
    });
  }

  onApproveRequest(request: SubscriptionRequest) {
    if (confirm(`Approve subscription upgrade to ${request.plan.planName} for ${request.vendor.name}?`)) {
      this.subService.approveRequest(request.id).subscribe({
        next: (res) => {
          this.notification.success(res.message || 'Upgrade request approved successfully.');
          this.loadRequests();
          this.loadAuditHistory();
          this.loadVendorSubscriptions();
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Failed to approve request', err);
          this.notification.error('Failed to approve upgrade request.');
          this.loadRequests();
          this.loadAuditHistory();
          this.loadVendorSubscriptions();
          this.cdr.detectChanges();
        }
      });
    }
  }

  onRejectRequest(request: SubscriptionRequest) {
    const remarks = prompt('Enter rejection remarks:', 'Invalid/unverified payment screenshot details');
    if (remarks !== null) {
      this.subService.rejectRequest(request.id, remarks).subscribe({
        next: (res) => {
          this.notification.success(res.message || 'Upgrade request rejected.');
          this.loadRequests();
          this.loadAuditHistory();
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Failed to reject request', err);
          this.notification.error('Failed to reject upgrade request.');
          this.loadRequests();
          this.loadAuditHistory();
          this.cdr.detectChanges();
        }
      });
    }
  }

  loadVendorSubscriptions() {
    this.subService.getVendorsSubscriptions().subscribe({
      next: (res) => {
        this.vendorSubscriptions = res.data || [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load vendor subscriptions', err);
        this.cdr.detectChanges();
      }
    });
  }
}
