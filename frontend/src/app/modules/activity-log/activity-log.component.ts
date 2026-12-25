import { Component, OnInit, inject, ChangeDetectorRef, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-activity-log',
  standalone: true,
  imports: [CommonModule, FormsModule, InputTextModule, ButtonModule],
  templateUrl: './activity-log.component.html',
  styleUrl: './activity-log.component.scss',
})
export class ActivityLogComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  @Input() searchQuery = '';
  localSearch = '';
  moduleFilter = 'all';
  dateFilter = '';

  logs: any[] = [];
  isLoading = false;

  modules = [
    { label: 'All Modules', value: 'all' },
    { label: 'Clients', value: 'clients' },
    { label: 'Projects', value: 'projects' },
    { label: 'Billing & Payments', value: 'billing' },
    { label: 'Services', value: 'services' },
    { label: 'Staff', value: 'staff' },
  ];

  ngOnInit(): void {
    this.loadLogs();
  }

  loadLogs(): void {
    this.isLoading = true;
    const params: Record<string, string> = {};
    if (this.moduleFilter !== 'all') params['module'] = this.moduleFilter;
    if (this.dateFilter) params['date'] = this.dateFilter;
    const q = (this.localSearch || this.searchQuery).trim();
    if (q) params['search'] = q;

    this.api.getActivityLogs(params).subscribe({
      next: (res) => {
        this.logs = Array.isArray(res) ? res : [];
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  get filteredLogs(): any[] {
    const q = (this.localSearch || this.searchQuery).trim().toLowerCase();
    return this.logs.filter((l) => {
      if (this.moduleFilter !== 'all' && (l.module || '').toLowerCase() !== this.moduleFilter) {
        return false;
      }
      if (this.dateFilter && !(l.created_at || '').startsWith(this.dateFilter)) {
        return false;
      }
      if (!q) return true;
      return [l.module, l.action_type, l.actor, l.description].some((v) =>
        (v || '').toString().toLowerCase().includes(q)
      );
    });
  }

  clearFilters(): void {
    this.localSearch = '';
    this.moduleFilter = 'all';
    this.dateFilter = '';
    this.loadLogs();
  }

  getActionBadgeClass(actionType: string): string {
    const a = (actionType || '').toLowerCase();
    if (a.includes('delete') || a.includes('cancel')) return 'badge-danger';
    if (a.includes('update') || a.includes('edit')) return 'badge-warning';
    if (a.includes('payment') || a.includes('paid') || a.includes('create') || a.includes('add')) return 'badge-success';
    return 'badge-info';
  }
}
