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
  selector: 'app-projects',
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
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss',
})
export class ProjectsComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  projects: any[] = [];
  clients: any[] = [];
  services: any[] = [];
  staff: any[] = [];

  showProjectModal = false;
  editingProjectId: number | null = null;
  editingProjectBaseCollected = 0;
  isSubmitting = false;

  showReminderModal = false;
  reminderModalStep = 1;
  projectReminder: any = {
    client_id: 0,
    related_type: 'projects',
    related_id: 0,
    title: '',
    description: '',
    category: 'Project Payment',
    due_date: new Date().toISOString().slice(0, 10),
    reminder_date: new Date().toISOString().slice(0, 10),
    priority: 'medium',
    notification_type: 'in_app',
    repeat_frequency: 'one_time',
    status: 'active',
  };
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
  projectModalStep = 1;
  projectClientBillings: any[] = [];

  newProject = {
    client_id: 0,
    service_id: 0,
    staff_id: null as number | null,
    project_name: '',
    payment_plan: 'one_time',
    price: 0,
    total_price_quoted: 0,
    payment_type: '',
    payment_mode: 'Online',
  };

  paymentPlanOptions = [
    { label: 'One Time', value: 'one_time' },
    { label: 'Monthly', value: 'monthly' },
    { label: 'Quarterly', value: 'quarterly' },
    { label: 'Yearly', value: 'yearly' },
  ];

  paymentTypeOptions = [
    { label: 'Advance', value: 'Advance' },
    { label: 'Deposit', value: 'Deposit' },
    { label: 'Installment', value: 'Installment' },
    { label: 'Finance', value: 'Finance' },
    { label: 'Cash', value: 'Cash' },
    { label: 'Final', value: 'Final' },
  ];

  paymentModeOptions = [
    { label: 'Online', value: 'Online' },
    { label: 'UPI', value: 'UPI' },
    { label: 'Cash', value: 'Cash' },
    { label: 'Bank Transfer', value: 'Bank Transfer' },
    { label: 'Card', value: 'Card' },
    { label: 'Cheque', value: 'Cheque' },
  ];

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.api.getProjects().subscribe({
      next: (res) => {
        this.projects = Array.isArray(res) ? res : (res?.data ?? []);
        this.cdr.markForCheck();
      },
    });
    this.api.getClients().subscribe({
      next: (res) => {
        this.clients = res;
        this.cdr.markForCheck();
      },
    });
    this.api.getServices().subscribe({
      next: (res) => {
        this.services = res;
        this.cdr.markForCheck();
      },
    });
    this.api.getStaff().subscribe({
      next: (res) => {
        this.staff = res;
        this.cdr.markForCheck();
      },
    });
  }

  openProjectModal(): void {
    this.editingProjectId = null;
    this.editingProjectBaseCollected = 0;
    this.projectModalStep = 1;
    this.projectClientBillings = [];
    this.newProject = {
      client_id: this.clients.length ? this.clients[0].id : 0,
      service_id: this.services.length ? this.services[0].id : 0,
      staff_id: null,
      project_name: '',
      payment_plan: 'one_time',
      price: this.services.length ? Number(this.services[0].default_price) || 0 : 0,
      total_price_quoted: this.services.length ? Number(this.services[0].default_price) || 0 : 0,
      payment_type: '',
      payment_mode: '',
    };
    this.showProjectModal = true;
  }

  get allProjectsTotal(): number {
    return this.projects.reduce((sum, p) => sum + (Number(p.total_price_quoted || p.price) || 0), 0);
  }

  get allProjectsCollected(): number {
    return this.projects.reduce((sum, p) => sum + (Number(p.price) || 0), 0);
  }

  get allProjectsOutstanding(): number {
    return Math.max(0, this.allProjectsTotal - this.allProjectsCollected);
  }

  get projectGivenAmount(): number {
    const currentInput = this.projectModalStep === 2 ? (Number(this.newProject.price) || 0) : 0;
    if (this.editingProjectId) {
      return this.editingProjectBaseCollected + currentInput;
    }
    const paidFromSession = this.projectClientBillings
      .filter((b) => b.status === 'paid')
      .reduce((sum, b) => sum + (Number(b.amount) || 0), 0);
    return paidFromSession + currentInput;
  }

  get projectDueAmount(): number {
    const total = Number(this.newProject.total_price_quoted) || 0;
    return Math.max(0, total - this.projectGivenAmount);
  }

  onProjectServiceChange(): void {
    const svc = this.services.find((s) => s.id === Number(this.newProject.service_id));
    if (svc) {
      this.newProject.price = Number(svc.default_price) || 0;
      this.newProject.total_price_quoted = Number(svc.default_price) || 0;
    }
  }

  goToProjectStep2(): void {
    if (!this.editingProjectId || !this.newProject.client_id) {
      this.projectModalStep = 2;
      return;
    }
    this.api.getClient(Number(this.newProject.client_id)).subscribe({
      next: (res) => {
        const svcId = Number(this.newProject.service_id);
        this.projectClientBillings = (res?.billings || []).filter(
          (b: any) => b.status === 'paid' && (!svcId || Number(b.service_id) === svcId)
        );
        this.projectModalStep = 2;
        this.cdr.markForCheck();
      },
      error: () => {
        this.projectClientBillings = [];
        this.projectModalStep = 2;
        this.cdr.markForCheck();
      },
    });
  }

  addProjectPayment(): void {
    if (this.isSubmitting || !this.newProject.client_id || !this.newProject.service_id) return;
    this.isSubmitting = true;
    const noteParts = [this.newProject.payment_type, this.newProject.payment_mode].filter(Boolean);
    this.api.createBilling({
      client_id: Number(this.newProject.client_id),
      service_id: Number(this.newProject.service_id),
      amount: Number(this.newProject.price) || 0,
      billing_date: new Date().toISOString().slice(0, 10),
      status: 'paid',
      notes: noteParts.length ? noteParts.join(' • ') : null,
    }).subscribe({
      next: (createdBilling) => {
        const addedAmount = Number(this.newProject.price) || 0;
        this.isSubmitting = false;
        this.newProject.price = 0;
        this.newProject.payment_type = '';
        this.newProject.payment_mode = '';
        if (this.editingProjectId) {
          this.editingProjectBaseCollected += addedAmount;
        } else if (createdBilling) {
          this.projectClientBillings = [createdBilling, ...this.projectClientBillings];
        }
        this.goToProjectStep2();
        this.cdr.markForCheck();
      },
      error: () => {
        this.isSubmitting = false;
        this.cdr.markForCheck();
      },
    });
  }

  openEditProject(p: any): void {
    this.editingProjectId = p.id;
    this.editingProjectBaseCollected = Number(p.price) || 0;
    this.projectModalStep = 1;
    this.projectClientBillings = [];
    this.newProject = {
      client_id: p.client_id,
      service_id: p.service_id,
      staff_id: p.staff_id ?? null,
      project_name: p.project_name || '',
      payment_plan: p.payment_plan || 'one_time',
      price: 0,
      total_price_quoted: Number(p.total_price_quoted) || 0,
      payment_type: p.payment_type || '',
      payment_mode: p.payment_mode || '',
    };
    this.showProjectModal = true;
    if (p.client_id) {
      this.api.getClient(Number(p.client_id)).subscribe({
        next: (res) => {
          const svcId = Number(this.newProject.service_id);
          this.projectClientBillings = (res?.billings || []).filter(
            (b: any) => b.status === 'paid' && (!svcId || Number(b.service_id) === svcId)
          );
          this.cdr.markForCheck();
        },
      });
    }
  }

  saveProject(): void {
    if (this.isSubmitting || !this.newProject.client_id || !this.newProject.service_id) return;
    this.isSubmitting = true;
    const payload = {
      ...this.newProject,
      client_id: Number(this.newProject.client_id),
      service_id: Number(this.newProject.service_id),
      price: this.projectGivenAmount,
      total_price_quoted: Number(this.newProject.total_price_quoted) || 0,
      project_name: this.newProject.project_name || null,
      payment_type: this.newProject.payment_type || null,
      payment_mode: this.newProject.payment_mode || null,
    };
    const req$ = this.editingProjectId
      ? this.api.updateProject(this.editingProjectId, payload)
      : this.api.createProject(payload);

    req$.subscribe({
      next: () => {
        this.isSubmitting = false;
        this.showProjectModal = false;
        this.loadAll();
        this.cdr.markForCheck();
      },
      error: () => {
        this.isSubmitting = false;
        this.cdr.markForCheck();
      },
    });
  }

  deleteProject(id: number): void {
    this.api.deleteProject(id).subscribe({
      next: () => this.loadAll(),
    });
  }

  openProjectReminder(p: any): void {
    const today = new Date().toISOString().slice(0, 10);
    this.reminderModalStep = 1;
    this.projectReminder = {
      client_id: p.client_id,
      related_type: 'projects',
      related_id: p.id,
      title: (p.project_name || p.service?.name || 'Project') + ' Payment Reminder',
      description: '',
      category: 'Project Payment',
      due_date: today,
      reminder_date: today,
      priority: 'medium',
      notification_type: 'in_app',
      repeat_frequency: p.payment_plan === 'monthly' ? 'monthly' : p.payment_plan === 'yearly' ? 'yearly' : 'one_time',
      status: 'active',
    };
    this.showReminderModal = true;
  }

  saveProjectReminder(): void {
    if (this.isSubmitting || !this.projectReminder.title.trim()) return;
    this.isSubmitting = true;
    this.api.createReminder(this.projectReminder).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.showReminderModal = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.isSubmitting = false;
        this.cdr.markForCheck();
      },
    });
  }
}
