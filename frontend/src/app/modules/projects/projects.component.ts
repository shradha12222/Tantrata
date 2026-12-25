import { Component, OnInit, inject, ChangeDetectorRef, Input } from '@angular/core';
import { forkJoin, of, switchMap } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DatePickerModule } from 'primeng/datepicker';
import { MessageService } from 'primeng/api';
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
    MultiSelectModule,
    InputTextModule,
    InputNumberModule,
    TableModule,
    TagModule,
    DatePickerModule,
  ],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss',
})
export class ProjectsComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);
  private messageService = inject(MessageService);

  @Input() searchQuery = '';
  localSearch = '';

  projects: any[] = [];

  get filteredProjects(): any[] {
    const q = (this.localSearch || this.searchQuery).trim().toLowerCase();
    if (!q) return this.projects;
    return this.projects.filter((p) =>
      [p.project_name, p.client?.name, p.client?.company_name, p.service?.name, p.staff?.name].some((v) =>
        (v || '').toString().toLowerCase().includes(q)
      )
    );
  }
  clients: any[] = [];
  services: any[] = [];
  staff: any[] = [];
  billings: any[] = [];

  showProjectModal = false;
  editingProjectId: number | null = null;
  editingProjectBaseCollected = 0;
  isSubmitting = false;

  showReminderModal = false;
  reminderModalStep = 1;

  showQuickClientModal = false;
  quickClient = { name: '', phone: '', email: '' };
  showQuickServiceModal = false;
  quickService = { name: '' };

  // Multiple Services Management
  showProjectServicesModal = false;
  expandedServiceIndex: number | null = null;
  step2Services: any[] = [];
  selectedProjectForServices: any = null;
  projectServicesList: any[] = [];
  showServiceFormModal = false;
  serviceModalStep = 1;
  editingProjectServiceId: number | null = null;
  serviceForm: any = {
    service_id: null as number | null,
    service_name: '',
    description: '',
    start_date: new Date().toISOString().slice(0, 10),
    renewal_date: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().slice(0, 10),
    billing_frequency: 'yearly',
    total_cost: 0,
    payment_type: 'pre_payment',
    advance_percentage: 50,
    service_status: 'active',
  };
  billingFrequencyOptions = [
    { label: 'Monthly', value: 'monthly' },
    { label: 'Quarterly', value: 'quarterly' },
    { label: 'Half-Yearly', value: 'half_yearly' },
    { label: 'Yearly', value: 'yearly' },
    { label: 'Custom Duration', value: 'custom' },
  ];
  serviceStatusOptions = [
    { label: 'Active', value: 'active' },
    { label: 'Pending', value: 'pending' },
    { label: 'Expired', value: 'expired' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  // Record Payment & History
  showRecordPaymentModal = false;
  selectedServiceForPayment: any = null;
  paymentForm: any = {
    payment_date: new Date().toISOString().slice(0, 10),
    amount: 0,
    payment_stage: 'advance',
    payment_method: 'UPI',
    transaction_reference: '',
    notes: '',
  };
  paymentStageOptions = [
    { label: 'Advance', value: 'advance' },
    { label: 'Post-Service', value: 'post_service' },
    { label: 'Additional', value: 'additional' },
  ];
  servicePaymentMethodOptions = [
    { label: 'Cash', value: 'Cash' },
    { label: 'UPI', value: 'UPI' },
    { label: 'Bank Transfer', value: 'Bank Transfer' },
    { label: 'Card', value: 'Card' },
    { label: 'Other', value: 'Other' },
  ];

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
    selected_service_ids: [] as number[],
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
    this.api.getBillings().subscribe({
      next: (res: any) => {
        this.billings = Array.isArray(res) ? res : (res?.data ?? []);
        this.cdr.markForCheck();
      },
    });
  }

  getProjectQuoted(p: any): number {
    return Number(p?.total_price_quoted ?? p?.total_cost ?? p?.price ?? 0) || 0;
  }

  getProjectCollected(p: any): number {
    const paidStatuses = ['paid', 'full paid', 'partial paid', 'advance'];
    const billingSum = this.billings
      .filter((b: any) => {
        const isPaid = paidStatuses.includes((b.status || '').toString().trim().toLowerCase());
        if (!isPaid) return false;
        if (b.project_id != null && p.id != null) {
          return Number(b.project_id) === Number(p.id);
        }
        return (
          Number(b.client_id) === Number(p.client_id) &&
          Number(b.service_id) === Number(p.service_id) &&
          (!b.domain_or_project || !p.project_name || b.domain_or_project === p.project_name)
        );
      })
      .reduce((sum: number, b: any) => sum + (Number(b.amount) || 0), 0);

    const serviceSum = Array.isArray(p?.project_services)
      ? p.project_services.reduce((sum: number, ps: any) => sum + (Number(ps?.payment_summary?.total_amount_received) || 0), 0)
      : 0;

    if (billingSum > 0 || serviceSum > 0) {
      return Math.max(billingSum, serviceSum);
    }
    return Number(p?.paid_amount ?? p?.price ?? 0) || 0;
  }

  getProjectOutstanding(p: any): number {
    return Math.max(0, this.getProjectQuoted(p) - this.getProjectCollected(p));
  }

  get allProjectsTotal(): number {
    return this.projects.reduce((sum, p) => sum + this.getProjectQuoted(p), 0);
  }

  get allProjectsCollected(): number {
    return this.projects.reduce((sum, p) => sum + this.getProjectCollected(p), 0);
  }

  get allProjectsOutstanding(): number {
    return this.projects.reduce((sum, p) => sum + this.getProjectOutstanding(p), 0);
  }

  get projectGivenAmount(): number {
    const serviceSum = this.step2Services.reduce(
      (sum, s) => sum + (Number(s.payment_summary?.total_amount_received) || 0),
      0
    );
    if (serviceSum > 0) {
      return serviceSum;
    }
    return this.editingProjectId ? this.editingProjectBaseCollected : 0;
  }

  get projectDueAmount(): number {
    const total = Number(this.newProject.total_price_quoted) || 0;
    return Math.max(0, total - this.projectGivenAmount);
  }

  openProjectModal(): void {
    this.editingProjectId = null;
    this.editingProjectBaseCollected = 0;
    this.projectModalStep = 1;
    this.projectClientBillings = [];
    this.newProject = {
      client_id: this.clients.length ? this.clients[0].id : 0,
      service_id: 0,
      selected_service_ids: [],
      staff_id: null,
      project_name: '',
      payment_plan: 'one_time',
      price: 0,
      total_price_quoted: 0,
      payment_type: '',
      payment_mode: 'Online',
    };
    this.showProjectModal = true;
  }

  openEditProject(p: any): void {
    this.editingProjectId = p.id;
    this.editingProjectBaseCollected = Number(p.price) || 0;
    this.projectModalStep = 1;
    this.projectClientBillings = [];
    this.newProject = {
      client_id: p.client_id,
      service_id: p.service_id,
      selected_service_ids: p.service_id ? [p.service_id] : [],
      staff_id: p.staff_id ?? null,
      project_name: p.project_name || '',
      payment_plan: p.payment_plan || 'one_time',
      price: 0,
      total_price_quoted: Number(p.total_price_quoted) || 0,
      payment_type: p.payment_type || '',
      payment_mode: p.payment_mode || 'Online',
    };
    this.buildStep2Services();
    this.showProjectModal = true;
    if (p.client_id) {
      this.selectedProjectForServices = { id: p.id, project_name: p.project_name };
      this.loadProjectServices();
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

  onProjectServiceChange(): void {
    const ids = this.newProject.selected_service_ids || [];
    this.newProject.service_id = ids.length ? ids[0] : 0;
    this.recalculateQuotedByPlan();
  }

  onPaymentPlanChange(): void {
    this.recalculateQuotedByPlan();
  }

  recalculateItemRenewalDate(item: any): void {
    if (!item?.start_date || item.billing_frequency === 'custom') return;
    const d = new Date(item.start_date);
    if (item.billing_frequency === 'monthly') d.setMonth(d.getMonth() + 1);
    else if (item.billing_frequency === 'quarterly') d.setMonth(d.getMonth() + 3);
    else if (item.billing_frequency === 'half_yearly') d.setMonth(d.getMonth() + 6);
    else d.setFullYear(d.getFullYear() + 1);
    item.renewal_date = d.toISOString().slice(0, 10);
    this.cdr.markForCheck();
  }

  onServiceCostChange(item: any): void {
    const cost = Number(item.total_cost) || 0;
    const paid = Number(item.payment_summary?.total_amount_received) || 0;
    item.payment_summary = {
      ...(item.payment_summary || {}),
      total_amount_received: paid,
      outstanding_amount: Math.max(0, cost - paid),
      payment_status: paid <= 0 ? 'Unpaid' : paid >= cost ? 'Fully Paid' : 'Partially Paid',
    };
    this.newProject.total_price_quoted = this.step2Services.reduce(
      (sum, s) => sum + (Number(s.total_cost) || 0),
      0
    );
  }

  recalculateQuotedByPlan(): void {
    // Quoted total is driven by per-service costs entered in the accordion
  }

  buildStep2Services(): void {
    const today = new Date().toISOString().slice(0, 10);
    const plan = this.newProject.payment_plan;
    const freq = (plan === 'monthly' || plan === 'quarterly' || plan === 'yearly') ? plan : 'yearly';
    const renew = new Date(today);
    if (freq === 'monthly') renew.setMonth(renew.getMonth() + 1);
    else if (freq === 'quarterly') renew.setMonth(renew.getMonth() + 3);
    else renew.setFullYear(renew.getFullYear() + 1);
    const renewalStr = renew.toISOString().slice(0, 10);

    const saved = this.editingProjectId ? [...this.projectServicesList] : [];
    const savedServiceIds = new Set(saved.map((item) => Number(item.service_id)));

    const ids = this.newProject.selected_service_ids || [];
    const unsaved = this.services
      .filter((s) => ids.includes(s.id) && !savedServiceIds.has(Number(s.id)))
      .map((s) => ({
        service_id: s.id,
        service_name: s.name,
        start_date: today,
        renewal_date: renewalStr,
        total_cost: 0,
        billing_frequency: freq,
        payment_type: 'pre_payment',
        payment_summary: { total_amount_received: 0, outstanding_amount: 0, payment_status: 'Unpaid' },
        is_unsaved: true,
      }));

    this.step2Services = [...saved, ...unsaved];
  }

  openServiceCard(card: any): void {
    if (card.is_unsaved) {
      this.openAddProjectService();
      this.serviceForm.service_id = card.service_id;
      this.serviceForm.service_name = card.service_name;
      this.serviceForm.total_cost = card.total_cost;
      return;
    }
    this.openRecordPayment(card);
  }

  goToProjectStep2(): void {
    this.expandedServiceIndex = null;
    if (this.editingProjectId) {
      this.selectedProjectForServices = { id: this.editingProjectId, project_name: this.newProject.project_name };
      this.loadProjectServices();
    } else {
      this.projectServicesList = [];
      this.buildStep2Services();
    }
    this.projectModalStep = 2;
  }

  goToProjectStep3(): void {
    if (!this.editingProjectId || !this.newProject.client_id) {
      this.projectModalStep = 3;
      return;
    }
    this.api.getClient(Number(this.newProject.client_id)).subscribe({
      next: (res) => {
        const svcId = Number(this.newProject.service_id);
        this.projectClientBillings = (res?.billings || []).filter(
          (b: any) => b.status === 'paid' && (!svcId || Number(b.service_id) === svcId)
        );
        this.projectModalStep = 3;
        this.cdr.markForCheck();
      },
      error: () => {
        this.projectClientBillings = [];
        this.projectModalStep = 3;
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
        this.newProject.payment_mode = 'Online';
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
      payment_mode: this.newProject.payment_mode || 'Online',
    };
    const req$ = this.editingProjectId
      ? this.api.updateProject(this.editingProjectId, payload)
      : this.api.createProject(payload);

    req$.subscribe({
      next: (savedRes: any) => {
        const projId = savedRes?.id || savedRes?.data?.id || this.editingProjectId;
        const calls = projId
          ? this.step2Services.map((s) =>
              s.is_unsaved
                ? this.api.createProjectService(projId, {
                    service_id: s.service_id,
                    staff_id: s.staff_id ?? null,
                    service_name: s.service_name,
                    start_date: s.start_date,
                    renewal_date: s.renewal_date,
                    billing_frequency: s.billing_frequency,
                    total_cost: s.total_cost,
                    payment_type: s.payment_type || 'pre_payment',
                    service_status: 'active',
                  }).pipe(
                    switchMap((created: any) => {
                      const psId = created?.id || created?.data?.id;
                      if (psId && s.payments?.length) {
                        return forkJoin(
                          s.payments.map((p: any) =>
                            this.api.recordProjectServicePayment(psId, {
                              payment_date: p.payment_date,
                              amount: p.amount,
                              payment_stage: p.payment_stage || 'advance',
                              payment_method: p.payment_method || 'UPI',
                              notes: p.notes || '',
                            })
                          )
                        );
                      }
                      return of(created);
                    })
                  )
                : this.api.updateProjectService(s.id, {
                    staff_id: s.staff_id ?? null,
                    start_date: s.start_date,
                    renewal_date: s.renewal_date,
                    billing_frequency: s.billing_frequency,
                    total_cost: s.total_cost,
                    payment_type: s.payment_type || 'pre_payment',
                  })
            )
          : [];
        if (calls.length) {
          forkJoin(calls).subscribe({
            next: () => {
              this.isSubmitting = false;
              this.showProjectModal = false;
              this.loadAll();
              this.cdr.markForCheck();
            },
            error: () => {
              this.isSubmitting = false;
              this.showProjectModal = false;
              this.loadAll();
              this.cdr.markForCheck();
            },
          });
          return;
        }
        this.isSubmitting = false;
        this.showProjectModal = false;
        this.api.logActivity({
          module: 'projects',
          action_type: this.editingProjectId ? 'Project Updated' : 'Project Added',
          description: `${this.editingProjectId ? 'Updated' : 'Added'} project "${this.newProject.project_name || '#' + (this.editingProjectId || '')}"`,
        });
        this.messageService.add({ severity: 'success', summary: 'Saved', detail: this.editingProjectId ? 'Project updated' : 'Project created' });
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
    const target = this.projects?.find((p: any) => p.id === id);
    this.api.deleteProject(id).subscribe({
      next: () => {
        this.api.logActivity({
          module: 'projects',
          action_type: 'Project Deleted',
          description: `Deleted project "${target?.project_name || '#' + id}"`,
        });
        this.messageService.add({ severity: 'info', summary: 'Deleted', detail: 'Project deleted' });
        this.loadAll();
      },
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

  saveQuickClient(): void {
    if (this.isSubmitting || !this.quickClient.name.trim()) return;
    this.isSubmitting = true;
    this.api.createClient({
      name: this.quickClient.name.trim(),
      phone: this.quickClient.phone ? `+91${this.quickClient.phone}` : null,
      email: this.quickClient.email || null,
    }).subscribe({
      next: (created) => {
        this.isSubmitting = false;
        this.clients = [created, ...this.clients];
        this.newProject.client_id = created.id;
        this.quickClient = { name: '', phone: '', email: '' };
        this.showQuickClientModal = false;
        this.cdr.markForCheck();
      },
      error: () => { this.isSubmitting = false; this.cdr.markForCheck(); },
    });
  }

  saveQuickService(): void {
    if (this.isSubmitting || !this.quickService.name.trim()) return;
    this.isSubmitting = true;
    this.api.createService({
      name: this.quickService.name.trim(),
      default_price: 0,
      billing_cycle: 'yearly',
      is_active: true,
    }).subscribe({
      next: (created) => {
        this.isSubmitting = false;
        this.services = [created, ...this.services];
        this.newProject.selected_service_ids = [...(this.newProject.selected_service_ids || []), created.id];
        this.onProjectServiceChange();
        this.buildStep2Services();
        this.quickService = { name: '' };
        this.showQuickServiceModal = false;
        this.cdr.markForCheck();
      },
      error: () => { this.isSubmitting = false; this.cdr.markForCheck(); },
    });
  }

  // Multiple Services Management Methods
  openProjectServices(p: any): void {
    this.selectedProjectForServices = p;
    this.showProjectServicesModal = true;
    this.loadProjectServices();
  }

  loadProjectServices(): void {
    if (!this.selectedProjectForServices) return;
    this.api.getProjectServices(this.selectedProjectForServices.id).subscribe({
      next: (res) => {
        this.projectServicesList = res || [];
        if (this.editingProjectId && this.projectServicesList.length) {
          const savedIds = this.projectServicesList
            .map((s: any) => Number(s.service_id))
            .filter((id: number) => id > 0);
          const merged = new Set([...(this.newProject.selected_service_ids || []), ...savedIds]);
          this.newProject.selected_service_ids = Array.from(merged);
        }
        this.buildStep2Services();
        this.cdr.markForCheck();
      },
    });
  }

  openAddProjectService(): void {
    this.editingProjectServiceId = null;
    this.serviceModalStep = 1;
    const today = new Date().toISOString().slice(0, 10);
    this.serviceForm = {
      service_id: this.services.length ? this.services[0].id : null,
      service_name: this.services.length ? this.services[0].name : '',
      description: '',
      start_date: today,
      renewal_date: today,
      billing_frequency: 'yearly',
      total_cost: this.services.length ? Number(this.services[0].default_price) || 0 : 0,
      payment_type: 'pre_payment',
      advance_percentage: 50,
      service_status: 'active',
    };
    this.recalculateRenewalDate();
    this.showServiceFormModal = true;
  }

  openEditProjectService(item: any): void {
    this.editingProjectServiceId = item.id;
    this.serviceModalStep = 1;
    this.serviceForm = {
      service_id: item.service_id,
      service_name: item.service_name,
      description: item.description || '',
      start_date: item.start_date,
      renewal_date: item.renewal_date,
      billing_frequency: item.billing_frequency || 'yearly',
      total_cost: Number(item.total_cost) || 0,
      payment_type: item.payment_type || 'pre_payment',
      advance_percentage: Number(item.advance_percentage) || 50,
      service_status: item.service_status || 'active',
    };
    this.showServiceFormModal = true;
  }

  onMasterServiceSelect(): void {
    const svc = this.services.find((s) => s.id === Number(this.serviceForm.service_id));
    if (svc) {
      this.serviceForm.service_name = svc.name;
      this.serviceForm.total_cost = Number(svc.default_price) || 0;
    }
  }

  recalculateRenewalDate(): void {
    if (!this.serviceForm.start_date || this.serviceForm.billing_frequency === 'custom') return;
    const d = new Date(this.serviceForm.start_date);
    if (this.serviceForm.billing_frequency === 'monthly') d.setMonth(d.getMonth() + 1);
    else if (this.serviceForm.billing_frequency === 'quarterly') d.setMonth(d.getMonth() + 3);
    else if (this.serviceForm.billing_frequency === 'half_yearly') d.setMonth(d.getMonth() + 6);
    else d.setFullYear(d.getFullYear() + 1);
    this.serviceForm.renewal_date = d.toISOString().slice(0, 10);
  }

  get calculatedDuration(): string {
    if (!this.serviceForm.start_date || !this.serviceForm.renewal_date) return '-';
    const s = new Date(this.serviceForm.start_date);
    const e = new Date(this.serviceForm.renewal_date);
    const months = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth());
    if (months >= 1) return `${months} ${months === 1 ? 'Month' : 'Months'}`;
    const days = Math.max(0, Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)));
    return `${days} ${days === 1 ? 'Day' : 'Days'}`;
  }

  get previewAdvanceAmount(): number {
    const total = Number(this.serviceForm.total_cost) || 0;
    if (this.serviceForm.payment_type === 'pre_payment') return total;
    if (this.serviceForm.payment_type === 'hybrid') return Math.round(total * ((Number(this.serviceForm.advance_percentage) || 50) / 100) * 100) / 100;
    return 0;
  }

  get previewPostAmount(): number {
    const total = Number(this.serviceForm.total_cost) || 0;
    return Math.max(0, Math.round((total - this.previewAdvanceAmount) * 100) / 100);
  }

  saveProjectService(): void {
    if (this.isSubmitting || !this.selectedProjectForServices || !this.serviceForm.service_name.trim()) return;
    this.isSubmitting = true;
    const req$ = this.editingProjectServiceId
      ? this.api.updateProjectService(this.editingProjectServiceId, this.serviceForm)
      : this.api.createProjectService(this.selectedProjectForServices.id, this.serviceForm);

    req$.subscribe({
      next: () => {
        this.isSubmitting = false;
        this.showServiceFormModal = false;
        this.loadProjectServices();
        this.cdr.markForCheck();
      },
      error: () => {
        this.isSubmitting = false;
        this.cdr.markForCheck();
      },
    });
  }

  deleteProjectService(id: number): void {
    if (!confirm('Delete this service and its payment history?')) return;
    this.api.deleteProjectService(id).subscribe({
      next: () => this.loadProjectServices(),
    });
  }

  renewServiceItem(item: any): void {
    if (!confirm(`Renew "${item.service_name}" for the next ${item.billing_frequency} period?`)) return;
    this.api.renewProjectService(item.id).subscribe({
      next: () => this.loadProjectServices(),
    });
  }

  openRecordPayment(item: any): void {
    this.selectedServiceForPayment = item;
    const outstanding = item.payment_summary?.outstanding_amount ?? item.total_cost;
    this.paymentForm = {
      payment_date: new Date().toISOString().slice(0, 10),
      amount: Number(outstanding) || 0,
      payment_stage: item.payment_type === 'post_payment' ? 'post_service' : 'advance',
      payment_method: 'UPI',
      transaction_reference: '',
      notes: '',
    };
    this.showRecordPaymentModal = true;
  }

  getPeriodPayments(item: any, periodId: number): any[] {
    return (item.payments || []).filter((p: any) => p.project_service_period_id === periodId);
  }

  quickAddServicePayment(item: any): void {
    const amount = Number(item._payAmount) || 0;
    if (this.isSubmitting || amount <= 0) return;

    const stage = item.payment_type === 'post_payment' ? 'post_service' : (item._payStage || 'advance');
    if (item.is_unsaved) {
      if (!this.selectedProjectForServices?.id && !this.editingProjectId) {
        const payRecord = {
          payment_date: item._payDate || new Date().toISOString().slice(0, 10),
          amount,
          payment_type: item.payment_type || 'pre_payment',
          payment_stage: stage,
          payment_method: item._payMethod || 'UPI',
          notes: item._payNotes || null,
        };
        item.payments = [payRecord, ...(item.payments || [])];
        const received = (item.payment_summary?.total_amount_received || 0) + amount;
        const cost = Number(item.total_cost) || 0;
        item.payment_summary = {
          total_amount_received: received,
          outstanding_amount: Math.max(0, cost - received),
          payment_status: received >= cost ? 'Fully Paid' : 'Partially Paid',
        };
        if (received >= cost && item.billing_frequency !== 'custom' && item.renewal_date) {
          const next = new Date(item.renewal_date);
          if (item.billing_frequency === 'monthly') next.setMonth(next.getMonth() + 1);
          else if (item.billing_frequency === 'quarterly') next.setMonth(next.getMonth() + 3);
          else if (item.billing_frequency === 'half_yearly') next.setMonth(next.getMonth() + 6);
          else next.setFullYear(next.getFullYear() + 1);
          item.renewal_date = next.toISOString().slice(0, 10);
        }
        item._payAmount = 0;
        item._payNotes = '';
        item._showHistory = true;
        this.cdr.markForCheck();
        return;
      }
      const projId = this.editingProjectId || this.selectedProjectForServices.id;
      this.isSubmitting = true;
      this.api.createProjectService(projId, {
        service_id: item.service_id,
        staff_id: item.staff_id ?? null,
        service_name: item.service_name,
        start_date: item.start_date,
        renewal_date: item.renewal_date,
        billing_frequency: item.billing_frequency,
        total_cost: item.total_cost,
        payment_type: item.payment_type || 'pre_payment',
        service_status: 'active',
      }).subscribe({
        next: (created) => {
          this.api.recordProjectServicePayment(created.id, {
            payment_date: item._payDate || new Date().toISOString().slice(0, 10),
            amount,
            payment_stage: stage,
            payment_method: item._payMethod || 'UPI',
            notes: item._payNotes || null,
          }).subscribe({
            next: (updated) => {
              this.isSubmitting = false;
              item.id = created.id;
              item.is_unsaved = false;
              item._payAmount = 0;
              item._payNotes = '';
              item.payments = updated?.payments || [];
              item.payment_summary = updated?.payment_summary || item.payment_summary;
              if (updated?.renewal_date) item.renewal_date = updated.renewal_date;
              item._showHistory = true;
              this.cdr.markForCheck();
            },
            error: () => { this.isSubmitting = false; this.cdr.markForCheck(); },
          });
        },
        error: () => { this.isSubmitting = false; this.cdr.markForCheck(); },
      });
      return;
    }

    this.isSubmitting = true;
    this.api.updateProjectService(item.id, {
      staff_id: item.staff_id ?? null,
      start_date: item.start_date,
      renewal_date: item.renewal_date,
      billing_frequency: item.billing_frequency,
      total_cost: item.total_cost,
      payment_type: item.payment_type || 'pre_payment',
    }).subscribe({
      next: () => {
        this.api.recordProjectServicePayment(item.id, {
          payment_date: item._payDate || new Date().toISOString().slice(0, 10),
          amount,
          payment_stage: stage,
          payment_method: item._payMethod || 'UPI',
          notes: item._payNotes || null,
        }).subscribe({
          next: (updated) => {
            this.isSubmitting = false;
            item._payAmount = 0;
            item._payNotes = '';
            item.payments = updated?.payments || item.payments || [];
            item.payment_summary = updated?.payment_summary || item.payment_summary;
            if (updated?.renewal_date) item.renewal_date = updated.renewal_date;
            item._showHistory = true;
            this.cdr.markForCheck();
          },
          error: () => { this.isSubmitting = false; this.cdr.markForCheck(); },
        });
      },
      error: () => { this.isSubmitting = false; this.cdr.markForCheck(); },
    });
  }

  submitServicePayment(): void {
    if (this.isSubmitting || !this.selectedServiceForPayment || !this.paymentForm.amount) return;
    this.isSubmitting = true;
    this.api.recordProjectServicePayment(this.selectedServiceForPayment.id, this.paymentForm).subscribe({
      next: (updated) => {
        this.isSubmitting = false;
        this.selectedServiceForPayment = updated;
        this.paymentForm.amount = updated.payment_summary?.outstanding_amount || 0;
        this.paymentForm.transaction_reference = '';
        this.paymentForm.notes = '';
        this.loadProjectServices();
        this.cdr.markForCheck();
      },
      error: () => {
        this.isSubmitting = false;
        this.cdr.markForCheck();
      },
    });
  }
}
