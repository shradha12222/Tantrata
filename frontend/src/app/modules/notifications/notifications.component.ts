import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DialogModule,
    ButtonModule,
    SelectModule,
    InputTextModule,
    InputNumberModule,
    TableModule,
    TagModule,
  ],
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.scss',
})
export class NotificationsComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  subTab: 'dashboard' | 'all' | 'upcoming' | 'overdue' | 'history' | 'settings' = 'dashboard';
  dashboardData: any = null;
  reminders: any[] = [];
  notificationLogs: any[] = [];
  settings: any[] = [];

  clients: any[] = [];
  services: any[] = [];
  projects: any[] = [];
  billings: any[] = [];

  searchQuery = '';
  statusFilter = '';
  priorityFilter = '';
  isSubmitting = false;

  showReminderModal = false;
  reminderModalStep = 1;
  editingReminderId: number | null = null;
  newReminder: any = this.emptyReminder();

  showSnoozeModal = false;
  snoozeTarget: any = null;
  snoozeCustomDate = '';

  moduleOptions = [
    { label: 'Custom (No link)', value: 'custom' },
    { label: 'Billing & Renewals', value: 'billings' },
    { label: 'Services', value: 'services' },
    { label: 'Projects', value: 'projects' },
  ];

  categoryOptions = [
    'Hosting Renewal',
    'Domain Renewal',
    'Monthly Payment',
    'Yearly Payment',
    'Service Renewal',
    'Project Payment',
    'Pending Payment',
    'Custom Reminder',
  ].map((c) => ({ label: c, value: c }));

  priorityOptions = [
    { label: 'Low', value: 'low' },
    { label: 'Medium', value: 'medium' },
    { label: 'High', value: 'high' },
  ];

  notificationTypeOptions = [
    { label: 'In-app', value: 'in_app' },
    { label: 'Email', value: 'email' },
    { label: 'Both', value: 'both' },
  ];

  repeatOptions = [
    { label: 'One-time', value: 'one_time' },
    { label: 'Monthly', value: 'monthly' },
    { label: 'Yearly', value: 'yearly' },
    { label: 'Custom', value: 'custom' },
  ];

  statusOptions = [
    { label: 'Active', value: 'active' },
    { label: 'Completed', value: 'completed' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  ngOnInit(): void {
    this.loadAll();
  }

  emptyReminder() {
    const today = new Date().toISOString().slice(0, 10);
    return {
      client_id: 0,
      related_type: 'custom',
      related_id: null as number | null,
      title: '',
      description: '',
      category: 'Custom Reminder',
      due_date: today,
      reminder_date: today,
      priority: 'medium',
      notification_type: 'in_app',
      repeat_frequency: 'one_time',
      status: 'active',
    };
  }

  loadAll(): void {
    this.api.getReminderDashboard().subscribe({
      next: (res) => {
        this.dashboardData = res;
        this.cdr.markForCheck();
      },
    });
    this.loadReminders();
    this.api.getNotifications().subscribe({
      next: (res) => {
        this.notificationLogs = res?.notifications || [];
        this.cdr.markForCheck();
      },
    });
    this.api.getReminderSettings().subscribe({
      next: (res) => {
        this.settings = res;
        this.cdr.markForCheck();
      },
    });
    this.api.getClients().subscribe({ next: (res) => (this.clients = res) });
    this.api.getServices().subscribe({ next: (res) => (this.services = res) });
    this.api.getProjects().subscribe({ next: (res) => (this.projects = Array.isArray(res) ? res : (res?.data ?? [])) });
    this.api.getBillings().subscribe({ next: (res) => (this.billings = res) });
  }

  loadReminders(): void {
    const params: Record<string, string> = {};
    if (this.subTab === 'upcoming') params['scope'] = 'upcoming';
    if (this.subTab === 'overdue') params['scope'] = 'overdue';
    if (this.statusFilter) params['status'] = this.statusFilter;
    if (this.priorityFilter) params['priority'] = this.priorityFilter;
    if (this.searchQuery.trim()) params['search'] = this.searchQuery.trim();

    this.api.getReminders(params).subscribe({
      next: (res) => {
        this.reminders = res;
        this.cdr.markForCheck();
      },
    });
  }

  setSubTab(tab: typeof this.subTab): void {
    this.subTab = tab;
    this.loadReminders();
  }

  syncNow(): void {
    this.api.syncReminders().subscribe({
      next: () => this.loadAll(),
    });
  }

  get relatedRecordOptions(): any[] {
    if (this.newReminder.related_type === 'billings') {
      return this.billings.map((b) => ({
        label: `#${b.id} - ${b.service?.name || 'Bill'} (₹${b.amount})`,
        value: b.id,
      }));
    }
    if (this.newReminder.related_type === 'services') {
      return this.services.map((s) => ({ label: s.name, value: s.id }));
    }
    if (this.newReminder.related_type === 'projects') {
      return this.projects.map((p) => ({
        label: `#${p.id} - ${p.service?.name || 'Project'} (${p.client?.name || ''})`,
        value: p.id,
      }));
    }
    return [];
  }

  openCreateModal(): void {
    this.editingReminderId = null;
    this.reminderModalStep = 1;
    this.newReminder = this.emptyReminder();
    if (this.clients.length) {
      this.newReminder.client_id = this.clients[0].id;
    }
    this.showReminderModal = true;
  }

  openEditModal(r: any): void {
    this.editingReminderId = r.id;
    this.reminderModalStep = 1;
    const relType = r.related_type?.includes('Billing')
      ? 'billings'
      : r.related_type?.includes('Service')
      ? 'services'
      : r.related_type?.includes('Project')
      ? 'projects'
      : 'custom';
    this.newReminder = {
      client_id: r.client_id,
      related_type: relType,
      related_id: r.related_id,
      title: r.title,
      description: r.description || '',
      category: r.category,
      due_date: r.due_date,
      reminder_date: r.reminder_date,
      priority: r.priority,
      notification_type: r.notification_type || 'in_app',
      repeat_frequency: r.repeat_frequency || 'one_time',
      status: r.status || 'active',
    };
    this.showReminderModal = true;
  }

  saveReminder(): void {
    if (this.isSubmitting || !this.newReminder.client_id || !this.newReminder.title.trim()) return;
    this.isSubmitting = true;
    const req$ = this.editingReminderId
      ? this.api.updateReminder(this.editingReminderId, this.newReminder)
      : this.api.createReminder(this.newReminder);

    req$.subscribe({
      next: () => {
        this.isSubmitting = false;
        this.showReminderModal = false;
        this.loadAll();
        this.cdr.markForCheck();
      },
      error: () => {
        this.isSubmitting = false;
        this.cdr.markForCheck();
      },
    });
  }

  completeReminder(id: number): void {
    this.api.completeReminder(id).subscribe({ next: () => this.loadAll() });
  }

  cancelReminder(id: number): void {
    this.api.cancelReminder(id).subscribe({ next: () => this.loadAll() });
  }

  openSnoozeModal(r: any): void {
    this.snoozeTarget = r;
    this.snoozeCustomDate = r.reminder_date;
    this.showSnoozeModal = true;
  }

  snoozeDays(days: number): void {
    if (!this.snoozeTarget) return;
    const d = new Date();
    d.setDate(d.getDate() + days);
    this.api.snoozeReminder(this.snoozeTarget.id, d.toISOString().slice(0, 10)).subscribe({
      next: () => {
        this.showSnoozeModal = false;
        this.loadAll();
      },
    });
  }

  snoozeCustom(): void {
    if (!this.snoozeTarget || !this.snoozeCustomDate) return;
    this.api.snoozeReminder(this.snoozeTarget.id, this.snoozeCustomDate).subscribe({
      next: () => {
        this.showSnoozeModal = false;
        this.loadAll();
      },
    });
  }

  saveSettings(): void {
    this.api.updateReminderSettings(this.settings).subscribe({
      next: (res) => {
        this.settings = res;
        this.cdr.markForCheck();
      },
    });
  }

  markLogRead(id: number): void {
    this.api.markNotificationRead(id).subscribe({ next: () => this.loadAll() });
  }

  markAllLogsRead(): void {
    this.api.markAllNotificationsRead().subscribe({ next: () => this.loadAll() });
  }

  remainingDays(dueDate: string): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    return Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  }

  statusSeverity(r: any): 'success' | 'warn' | 'danger' | 'secondary' | 'info' {
    if (r.status === 'completed') return 'success';
    if (r.status === 'cancelled') return 'secondary';
    const days = this.remainingDays(r.due_date);
    if (days < 0) return 'danger';
    if (days <= 3) return 'warn';
    return 'info';
  }
}
