// Authentication Models
export interface AdminUser {
  id?: string;
  userId?: string;
  name?: string;
  email: string;
  mobile?: string;
  mobileNumber?: string;
  role: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: AdminUser;
}

// Dashboard Models
export interface DashboardCounters {
  totalCompanies: number;
  totalVendors: number;
  totalCustomers: number;
  pendingSubscriptionRequests: number;
}

export interface DashboardSubscriptions {
  active: number;
  expiringSoon: number;
  gracePeriod: number;
  expired: number;
}

export interface PlanDistribution {
  planCode: string;
  planName: string;
  count: number;
}

export interface Financials {
  totalRevenue: number;
  currency: string;
}

export interface DashboardData {
  counters: DashboardCounters;
  subscriptions: DashboardSubscriptions;
  planDistribution: PlanDistribution[];
  financials: Financials;
}

export interface DashboardResponse {
  success: boolean;
  data: DashboardData;
}

// Company Models
export interface Company {
  id?: string;
  name: string;
  city: string;
  state: string;
  address: string;
  email: string;
  phone: string;
  gstin: string;
  isActive?: boolean;
  _count?: { vendors: number };
  vendors?: Array<{ id: string; name: string; mobileNumber: string }>;
}

// Vendor Models
export interface Vendor {
  id: string;
  name: string;
  address?: string;
  mobileNumber: string;
  status: string;
  createdAt?: string;
  joinDate?: string;
  lastActive?: string;
  customerCount?: number;
  _count?: { customers: number };
  subscriptions?: Array<{ plan: string; status: string }>;
}

// Customer Models
export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  isActive: boolean;
  area?: { id?: string; name: string };
  vendor?: { id: string; name: string };
}

// Area Models
export interface Area {
  id?: string;
  name: string;
  description: string;
  status?: string;
}

// Subscription Plan Models
export interface SubscriptionPlan {
  id?: string;
  planCode: string;
  planName: string;
  description: string;
  price: number | string;
  customerLimit: number;
  durationDays: number;
  isActive?: boolean;
}

// Subscription Request Models
export interface SubscriptionRequest {
  id: string;
  requestedAmount: string;
  paymentMode: string;
  requestStatus: string;
  vendor: { id: string; name: string };
  plan: { id: string; planName: string };
  remarks?: string;
}

// System Setting Models
export interface SystemSetting {
  id?: string;
  settingKey: string;
  settingValue: string;
  description?: string;
}
