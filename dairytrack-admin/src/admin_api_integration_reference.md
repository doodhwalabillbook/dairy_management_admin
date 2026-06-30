# Super Admin API Integration Reference

This document provides a comprehensive specification of all endpoints, parameters, request payloads, and success responses required to integrate your **Angular Super Admin Web Panel**.

---

## Headers Requirement
For all endpoints except **Admin Login**, you must include the following Authorization header:
```http
Authorization: Bearer <your_jwt_token>
Content-Type: application/json
```

---

## 1. Authentication

### A. Admin Login (Email & Password)
Logs in the administrator using their email and password.
*   **Method**: `POST`
*   **Path**: `/api/v1/admin/login`
*   **Request Body**:
    ```json
    {
      "email": "admin@dairytrack.com",
      "password": "AdminPassword123"
    }
    ```
*   **Response (`200 OK`)**:
    ```json
    {
      "message": "Login successful",
      "token": "eyJhbGciOi...",
      "user": {
        "id": "admin-user-uuid",
        "name": "Super Admin",
        "email": "admin@dairytrack.com",
        "mobileNumber": "9999999999",
        "role": "ADMIN"
      }
    }
    ```

### B. Admin Forgot Password
Generates a stateless JWT password reset token. In a production environment, this would send a reset link to the email.
*   **Method**: `POST`
*   **Path**: `/api/v1/admin/forgot-password`
*   **Request Body**:
    ```json
    {
      "email": "admin@dairytrack.com"
    }
    ```
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "message": "Password reset token generated successfully.",
      "resetToken": "eyJhbGciOi..."
    }
    ```

### C. Admin Reset Password
Updates the password of the administrator account matching the email using the reset token.
*   **Method**: `POST`
*   **Path**: `/api/v1/admin/reset-password`
*   **Request Body**:
    ```json
    {
      "email": "admin@dairytrack.com",
      "token": "eyJhbGciOi...",
      "newPassword": "NewPassword789"
    }
    ```
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "message": "Password reset successfully"
    }
    ```

### D. Admin Profile
Retrieves details of the currently authenticated administrator.
*   **Method**: `GET`
*   **Path**: `/api/v1/profile`
*   **Response (`200 OK`)**:
    ```json
    {
      "user": {
        "userId": "admin-user-uuid",
        "mobile": "9999999999",
        "email": "admin@dairytrack.com",
        "role": "ADMIN"
      }
    }
    ```

---

## 2. Super Admin Dashboard
Retrieves global platform statistics and financial analytics.
*   **Method**: `GET`
*   **Path**: `/api/admin/dashboard`
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "data": {
        "counters": {
          "totalCompanies": 4,
          "totalVendors": 2,
          "totalCustomers": 128,
          "pendingSubscriptionRequests": 1
        },
        "subscriptions": {
          "active": 35,
          "expiringSoon": 2,
          "gracePeriod": 1,
          "expired": 0
        },
        "planDistribution": [
          { "planCode": "FREE", "planName": "FREE", "count": 10 },
          { "planCode": "BASIC", "planName": "BASIC", "count": 25 }
        ],
        "financials": {
          "totalRevenue": 1225.00,
          "currency": "INR"
        }
      }
    }
    ```

---

## 3. Company Management

### A. Create Company
*   **Method**: `POST`
*   **Path**: `/api/v1/companies`
*   **Request Body**:
    ```json
    {
      "name": "Cooperatives Dairy Group",
      "city": "Mumbai",
      "state": "Maharashtra",
      "address": "456 Dairy Blvd",
      "email": "coop@dairy.com",
      "phone": "9876543210",
      "gstin": "27AAAAA1111A1Z1"
    }
    ```
*   **Response (`210 Created`)**:
    ```json
    {
      "success": true,
      "data": {
        "id": "company-uuid",
        "name": "Cooperatives Dairy Group",
        "city": "Mumbai",
        "state": "Maharashtra",
        "isActive": true
      }
    }
    ```

### B. List All Companies (Paginated)
*   **Method**: `GET`
*   **Path**: `/api/v1/companies`
*   **Parameters**: `page` (default 1), `limit` (default 10)
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "data": [
        {
          "id": "company-uuid",
          "name": "Cooperatives Dairy Group",
          "city": "Mumbai",
          "isActive": true,
          "_count": { "vendors": 3 }
        }
      ]
    }
    ```

### C. Get Company by ID
*   **Method**: `GET`
*   **Path**: `/api/v1/companies/:id`
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "data": {
        "id": "company-uuid",
        "name": "Cooperatives Dairy Group",
        "city": "Mumbai",
        "isActive": true,
        "vendors": [
          { "id": "vendor-uuid", "name": "Vendor Branch 1", "mobileNumber": "9876543210" }
        ]
      }
    }
    ```

### D. Update Company Details
*   **Method**: `PUT`
*   **Path**: `/api/v1/companies/:id`
*   **Request Body** (All fields optional):
    ```json
    {
      "name": "Cooperatives Dairy Group Updated",
      "city": "Pune",
      "email": "info@coopdairy.com"
    }
    ```
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "message": "Company updated successfully",
      "data": {
        "id": "company-uuid",
        "name": "Cooperatives Dairy Group Updated",
        "city": "Pune",
        "email": "info@coopdairy.com"
      }
    }
    ```

### E. Deactivate Company (Soft Delete)
Deactivates a company (sets `isActive = false`).
*   **Method**: `DELETE`
*   **Path**: `/api/v1/companies/:id`
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "message": "Company deactivated successfully"
    }
    ```

---

## 4. Vendor Management

### A. Register Vendor under Company
Registers a vendor and links them to a specific company ID.
*   **Method**: `POST`
*   **Path**: `/api/v1/companies/vendors`
*   **Request Body**:
    ```json
    {
      "companyId": "company-uuid",
      "name": "Branch Manager 1",
      "mobileNumber": "9876543211",
      "pin": "4321",
      "phone": "9876543211",
      "email": "branch1@dairy.com",
      "address": "Branch Office 1"
    }
    ```
*   **Response (`201 Created`)**:
    ```json
    {
      "success": true,
      "data": {
        "id": "vendor-uuid",
        "name": "Branch Manager 1",
        "mobileNumber": "9876543211",
        "status": "ACTIVE"
      }
    }
    ```

### B. Register Vendor Globally (No Company link required)
Registers a vendor directly at the administrator context.
*   **Method**: `POST`
*   **Path**: `/api/v1/admin/vendors/registration`
*   **Request Body**:
    ```json
    {
      "name": "Independent Vendor",
      "mobileNumber": "9123456789",
      "pin": "1111",
      "address": "Street Main 1"
    }
    ```
*   **Response (`201 Created`)**:
    ```json
    {
      "success": true,
      "message": "Vendor registered successfully",
      "data": {
        "id": "vendor-uuid",
        "name": "Independent Vendor",
        "mobileNumber": "9123456789",
        "status": "ACTIVE"
      }
    }
    ```

### C. List All Vendors (Global Paginated & Filterable)
*   **Method**: `GET`
*   **Path**: `/api/v1/admin/vendors`
*   **Parameters**:
    *   `page` (default 1)
    *   `size` (default 10)
    *   `search` (name or address search)
    *   `status` (`ACTIVE` or `INACTIVE`)
    *   `mobileNumber` (exact match)
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "data": {
        "vendors": [
          {
            "id": "vendor-uuid",
            "name": "Branch Manager 1",
            "address": "Branch Office 1",
            "mobileNumber": "9876543211",
            "status": "ACTIVE",
            "createdAt": "2026-06-14T11:24:10Z",
            "_count": { "customers": 45 }
          }
        ],
        "total": 1
      }
    }
    ```

### D. Get Vendor details
*   **Method**: `GET`
*   **Path**: `/api/v1/admin/vendors/:id`
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "data": {
        "id": "vendor-uuid",
        "name": "Branch Manager 1",
        "address": "Branch Office 1",
        "mobileNumber": "9876543211",
        "status": "ACTIVE",
        "_count": { "customers": 45 }
      }
    }
    ```

### E. Update Vendor Details
*   **Method**: `PUT`
*   **Path**: `/api/v1/admin/vendors/:id`
*   **Request Body**:
    ```json
    {
      "name": "Branch Manager Updated",
      "address": "New Branch Office 2",
      "pin": "9999" 
    }
    ```
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "message": "Vendor updated successfully",
      "data": {
        "id": "vendor-uuid",
        "name": "Branch Manager Updated",
        "address": "New Branch Office 2",
        "mobileNumber": "9876543211",
        "status": "ACTIVE"
      }
    }
    ```

### F. Toggle Vendor Status (Activate/Deactivate)
*   **Method**: `PATCH`
*   **Path**: `/api/v1/admin/vendors/:id/status`
*   **Request Body**:
    ```json
    {
      "status": "INACTIVE"
    }
    ```
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "message": "Status updated successfully",
      "data": {
        "id": "vendor-uuid",
        "name": "Branch Manager Updated",
        "status": "INACTIVE"
      }
    }
    ```

### G. Deactivate/Soft Delete Vendor
*   **Method**: `DELETE`
*   **Path**: `/api/v1/admin/vendors/:id`
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "message": "Vendor deactivated successfully"
    }
    ```

### H. Reset Vendor PIN
Force-updates a vendor's PIN bypasses the current PIN requirements.
*   **Method**: `POST`
*   **Path**: `/api/v1/admin/vendors/:id/reset-pin`
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "message": "PIN reset successfully"
    }
    ```

---

## 5. Customer Management

### A. List All Customers Globally (Paginated)
*   **Method**: `GET`
*   **Path**: `/api/v1/customers`
*   **Parameters**:
    *   `page` (default 1)
    *   `limit` (default 10)
    *   `vendorId` (UUID filter)
    *   `areaId` (UUID filter)
    *   `isActive` (boolean filter)
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "total": 1,
      "page": 1,
      "limit": 10,
      "data": [
        {
          "id": "customer-uuid",
          "name": "Ramesh Kumar",
          "phone": "9876543210",
          "address": "123 Street",
          "isActive": true
        }
      ]
    }
    ```

---

## 6. Area Management

### A. Create Area
*   **Method**: `POST`
*   **Path**: `/api/v1/admin/areas`
*   **Request Body**:
    ```json
    {
      "name": "Downtown",
      "description": "City center deliveries"
    }
    ```
*   **Response (`201 Created`)**:
    ```json
    {
      "success": true,
      "data": {
        "id": "area-uuid",
        "name": "Downtown",
        "description": "City center deliveries"
      }
    }
    ```

### B. List All Areas (Paginated)
*   **Method**: `GET`
*   **Path**: `/api/v1/admin/areas`
*   **Parameters**: `page` (default 1), `size` (default 10), `search` (name query), `status` (`ACTIVE`/`INACTIVE`)
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "data": [
        {
          "id": "area-uuid",
          "name": "Downtown",
          "description": "City center deliveries",
          "status": "ACTIVE"
        }
      ]
    }
    ```

### C. Get Area by ID
*   **Method**: `GET`
*   **Path**: `/api/v1/admin/areas/:id`
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "data": {
        "id": "area-uuid",
        "name": "Downtown",
        "description": "City center deliveries",
        "status": "ACTIVE"
      }
    }
    ```

### D. Update Area Details
*   **Method**: `PUT`
*   **Path**: `/api/v1/admin/areas/:id`
*   **Request Body**:
    ```json
    {
      "name": "Downtown West",
      "description": "Updated center description"
    }
    ```
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "message": "Target updated successfully",
      "data": {
        "id": "area-uuid",
        "name": "Downtown West",
        "description": "Updated center description"
      }
    }
    ```

### E. Deactivate Area (Soft Delete)
*   **Method**: `DELETE`
*   **Path**: `/api/v1/admin/areas/:id`
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "message": "Successfully soft deleted"
    }
    ```

### F. Get Customers in Area
*   **Method**: `GET`
*   **Path**: `/api/v1/admin/areas/:areaId/customers`
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "data": [
        {
          "id": "customer-uuid",
          "name": "Ramesh Kumar",
          "phone": "9876543210",
          "area": { "name": "Downtown West" }
        }
      ]
    }
    ```

---

## 7. Subscription Plans CRUD

### A. List All Subscription Plans (Active & Inactive)
*   **Method**: `GET`
*   **Path**: `/api/admin/subscriptions/plans`
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "data": [
        {
          "id": "plan-uuid",
          "planCode": "BASIC",
          "planName": "BASIC Plan",
          "description": "50 Customers Limit",
          "price": "49.00",
          "customerLimit": 50,
          "durationDays": 30,
          "isActive": true
        }
      ]
    }
    ```

### B. Create Subscription Plan
*   **Method**: `POST`
*   **Path**: `/api/admin/subscriptions/plans`
*   **Request Body**:
    ```json
    {
      "planCode": "ENTERPRISE",
      "planName": "Enterprise Tier",
      "description": "Tailored plan for large scale business",
      "price": 499.00,
      "customerLimit": 1000,
      "durationDays": 90
    }
    ```
*   **Response (`201 Created`)**:
    ```json
    {
      "success": true,
      "message": "Subscription plan created successfully",
      "data": {
        "id": "new-plan-uuid",
        "planCode": "ENTERPRISE",
        "planName": "Enterprise Tier",
        "price": 499.00,
        "isActive": true
      }
    }
    ```

### C. Update Subscription Plan Details
*   **Method**: `PUT`
*   **Path**: `/api/admin/subscriptions/plans/:id`
*   **Request Body**:
    ```json
    {
      "planName": "Enterprise Elite",
      "price": 549.00,
      "customerLimit": 1200
    }
    ```
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "message": "Subscription plan updated successfully",
      "data": {
        "id": "new-plan-uuid",
        "planName": "Enterprise Elite",
        "price": 549.00
      }
    }
    ```

### D. Toggle Plan Status (Activate/Deactivate)
Deactivating a plan blocks new upgrade requests to it.
*   **Method**: `PATCH`
*   **Path**: `/api/admin/subscriptions/plans/:id/status`
*   **Request Body**:
    ```json
    {
      "isActive": false
    }
    ```
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "message": "Subscription plan deactivated successfully",
      "data": {
        "id": "new-plan-uuid",
        "isActive": false
      }
    }
    ```

---

## 8. Subscription Upgrade/Renewal Requests

### A. List Pending Upgrade/Renewal Requests
*   **Method**: `GET`
*   **Path**: `/api/admin/subscriptions/requests`
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "data": [
        {
          "id": "request-uuid",
          "requestedAmount": "99.00",
          "paymentMode": "QR_CODE",
          "requestStatus": "PENDING",
          "vendor": { "id": "vendor-uuid", "name": "Vendor Business" },
          "plan": { "id": "plan-uuid", "planName": "STANDARD" }
        }
      ]
    }
    ```

### B. Get Request Details
*   **Method**: `GET`
*   **Path**: `/api/admin/subscriptions/requests/:id`
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "data": {
        "id": "request-uuid",
        "requestedAmount": "99.00",
        "paymentMode": "QR_CODE",
        "requestStatus": "PENDING",
        "vendor": { "id": "vendor-uuid", "name": "Vendor Business" },
        "plan": { "id": "plan-uuid", "planName": "STANDARD" }
      }
    }
    ```

### C. Approve Subscription Upgrade/Renewal Request
This updates the request to `APPROVED`, expires their current active subscription, and activates the new subscription plan for the vendor atomically.
*   **Method**: `PUT`
*   **Path**: `/api/admin/subscriptions/requests/:id/approve`
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "message": "Subscription request approved successfully",
      "data": {
        "id": "new-active-subscription-uuid",
        "status": "ACTIVE",
        "startDate": "2026-06-14T11:24:10Z",
        "expiryDate": "2026-07-14T11:24:10Z"
      }
    }
    ```

### D. Reject Subscription Upgrade/Renewal Request
*   **Method**: `PUT`
*   **Path**: `/api/admin/subscriptions/requests/:id/reject`
*   **Request Body**:
    ```json
    {
      "remarks": "Invalid/unverified payment screenshot details"
    }
    ```
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "message": "Subscription request rejected successfully"
    }
    ```

### E. Get Subscriptions Status of All Vendors
*   **Method**: `GET`
*   **Path**: `/api/admin/subscriptions/vendors`
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "data": [
        {
          "id": "subscription-uuid",
          "status": "ACTIVE",
          "startDate": "2026-06-14T11:24:10Z",
          "expiryDate": "2026-07-14T11:24:10Z",
          "vendor": { "id": "vendor-uuid", "name": "Vendor Business" },
          "plan": { "planName": "BASIC" }
        }
      ]
    }
    ```

### F. Global Subscription Audit History Logs
Returns a log of all subscription transitions on the platform.
*   **Method**: `GET`
*   **Path**: `/api/admin/subscriptions/history`
*   **Parameters**: `page` (default 1), `limit` (default 20), `search` (filter query)
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "total": 1,
      "page": 1,
      "limit": 20,
      "data": [
        {
          "id": "log-uuid",
          "action": "UPGRADE",
          "createdAt": "2026-06-14T11:24:10Z",
          "vendor": { "name": "Vendor Business" },
          "oldPlan": { "planName": "FREE" },
          "newPlan": { "planName": "BASIC" }
        }
      ]
    }
    ```

---

## 9. Platform System Settings

### A. Get All Settings
*   **Method**: `GET`
*   **Path**: `/api/admin/settings`
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "data": [
        {
          "id": "setting-uuid",
          "settingKey": "SUBSCRIPTION_GRACE_PERIOD_DAYS",
          "settingValue": "7",
          "description": "Number of grace period days for an expired subscription"
        }
      ]
    }
    ```

### B. Update System Setting
*   **Method**: `PUT`
*   **Path**: `/api/admin/settings`
*   **Request Body**:
    ```json
    {
      "settingKey": "SUBSCRIPTION_GRACE_PERIOD_DAYS",
      "settingValue": "10"
    }
    ```
*   **Response (`200 OK`)**:
    ```json
    {
      "success": true,
      "message": "Setting updated successfully"
    }
    ```
