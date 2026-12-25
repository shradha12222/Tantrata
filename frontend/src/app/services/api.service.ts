import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private baseUrl = 'http://127.0.0.1:8000/api';

  getDashboard(): Observable<any> {
    return this.http.get(`${this.baseUrl}/dashboard`);
  }

  getClients(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/clients`);
  }

  getClient(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/clients/${id}`);
  }

  createClient(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/clients`, data);
  }

  deleteClient(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/clients/${id}`);
  }

  updateClient(id: number, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/clients/${id}`, data);
  }

  getServices(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/services`);
  }

  createService(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/services`, data);
  }

  updateService(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/services/${id}`, data);
  }

  deleteService(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/services/${id}`);
  }

  getBillings(status?: string): Observable<any[]> {
    const url = status && status !== 'all'
      ? `${this.baseUrl}/billings?status=${status}`
      : `${this.baseUrl}/billings`;
    return this.http.get<any[]>(url);
  }

  createBilling(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/billings`, data);
  }

  updateBilling(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/billings/${id}`, data);
  }

  deleteBilling(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/billings/${id}`);
  }

  markBillingPaid(id: number): Observable<any> {
    return this.http.patch(`${this.baseUrl}/billings/${id}/mark-paid`, {});
  }

  getProjects(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/projects`);
  }

  createProject(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/projects`, data);
  }

  updateProject(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/projects/${id}`, data);
  }

  deleteProject(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/projects/${id}`);
  }

  // Project Multiple Services, Renewals & Payments
  getProjectServices(projectId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/projects/${projectId}/services`);
  }

  createProjectService(projectId: number, data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/projects/${projectId}/services`, data);
  }

  updateProjectService(projectServiceId: number, data: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/project-services/${projectServiceId}`, data);
  }

  deleteProjectService(projectServiceId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/project-services/${projectServiceId}`);
  }

  recordProjectServicePayment(projectServiceId: number, data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/project-services/${projectServiceId}/payments`, data);
  }

  renewProjectService(projectServiceId: number, data: any = {}): Observable<any> {
    return this.http.post(`${this.baseUrl}/project-services/${projectServiceId}/renew`, data);
  }

  getStaff(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/staff`);
  }

  createStaff(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/staff`, data);
  }

  updateStaff(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/staff/${id}`, data);
  }

  deleteStaff(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/staff/${id}`);
  }

  // Notifications & Reminders
  getReminderDashboard(): Observable<any> {
    return this.http.get(`${this.baseUrl}/reminders/dashboard`);
  }

  getReminders(params: Record<string, string> = {}): Observable<any[]> {
    const query = new URLSearchParams(params).toString();
    const url = query ? `${this.baseUrl}/reminders?${query}` : `${this.baseUrl}/reminders`;
    return this.http.get<any[]>(url);
  }

  createReminder(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/reminders`, data);
  }

  updateReminder(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/reminders/${id}`, data);
  }

  completeReminder(id: number): Observable<any> {
    return this.http.patch(`${this.baseUrl}/reminders/${id}/complete`, {});
  }

  snoozeReminder(id: number, snoozed_until: string): Observable<any> {
    return this.http.patch(`${this.baseUrl}/reminders/${id}/snooze`, { snoozed_until });
  }

  rescheduleReminder(id: number, reminder_date: string, due_date?: string): Observable<any> {
    return this.http.patch(`${this.baseUrl}/reminders/${id}/reschedule`, { reminder_date, due_date });
  }

  cancelReminder(id: number): Observable<any> {
    return this.http.patch(`${this.baseUrl}/reminders/${id}/cancel`, {});
  }

  syncReminders(): Observable<any> {
    return this.http.post(`${this.baseUrl}/reminders/sync`, {});
  }

  getNotifications(limit = 50): Observable<any> {
    return this.http.get(`${this.baseUrl}/notifications?limit=${limit}`);
  }

  markNotificationRead(id: number): Observable<any> {
    return this.http.patch(`${this.baseUrl}/notifications/${id}/read`, {});
  }

  markAllNotificationsRead(): Observable<any> {
    return this.http.patch(`${this.baseUrl}/notifications/mark-all-read`, {});
  }

  getReminderSettings(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/reminder-settings`);
  }

  updateReminderSettings(settings: any[]): Observable<any[]> {
    return this.http.put<any[]>(`${this.baseUrl}/reminder-settings`, { settings });
  }

  // Activity Log
  getActivityLogs(params: Record<string, string> = {}): Observable<any[]> {
    const query = new URLSearchParams(params).toString();
    const url = query ? `${this.baseUrl}/activity-logs?${query}` : `${this.baseUrl}/activity-logs`;
    return this.http.get<any[]>(url);
  }

  logActivity(entry: {
    module: string;
    action_type: string;
    description: string;
    actor?: string;
    meta?: any;
  }): void {
    this.http
      .post(`${this.baseUrl}/activity-logs`, {
        actor: 'Admin',
        ...entry,
      })
      .subscribe({ error: () => {} });
  }
}
