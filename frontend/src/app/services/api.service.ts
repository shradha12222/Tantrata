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

  getServices(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/services`);
  }

  createService(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/services`, data);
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

  markBillingPaid(id: number): Observable<any> {
    return this.http.patch(`${this.baseUrl}/billings/${id}/mark-paid`, {});
  }
}
