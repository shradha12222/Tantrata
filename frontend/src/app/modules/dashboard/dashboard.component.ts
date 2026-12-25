import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, TableModule, TagModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  dashboard: any = null;
  pendingPayments: any[] = [];
  recentActivities: any[] = [];
  isLoading = true;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading = true;
    forkJoin({
      dash: this.api.getDashboard(),
      billings: this.api.getBillings(),
      notifications: this.api.getNotifications(6),
    }).subscribe({
      next: ({ dash, billings, notifications }: any) => {
        this.dashboard = dash || {};
        const billsList = Array.isArray(billings) ? billings : (billings?.data || []);
        this.pendingPayments = billsList
          .filter((b: any) => ['pending', 'partial', 'overdue'].includes((b.status || '').toLowerCase()))
          .slice(0, 6);
        this.recentActivities = notifications?.notifications || [];
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.api.getDashboard().subscribe({
          next: (res) => {
            this.dashboard = res || {};
            this.isLoading = false;
            this.cdr.markForCheck();
          },
          error: () => {
            this.isLoading = false;
            this.cdr.markForCheck();
          },
        });
      },
    });
  }
}
