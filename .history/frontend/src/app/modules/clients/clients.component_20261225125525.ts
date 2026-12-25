import { Component, OnInit, inject, ChangeDetectorRef, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    TableModule,
    TagModule,
  ],
  templateUrl: './clients.component.html',
  styleUrl: './clients.component.scss',
})
export class ClientsComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);
  private messageService = inject(MessageService);

  @Input() searchQuery = '';
  localSearch = '';

  clients: any[] = [];
  showClientModal = false;
  editingClientId: number | null = null;
  formError = '';
  private nameRegex = /^[\p{L}\s.'-]+$/u;
  private emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  isSubmitting = false;
  showHistoryModal = false;
  historyModalStep = 1;
 selectedClientHistory: any = null;
  selectedClientProject: any = null;
  expandedProjectId: number | null = null;
  projectSearch: string = '';
  expandedClientId: number | null = null;
  projectMode: 'list' | 'view' | 'form' = 'list';
  editingProjectId: number | null = null;
  servicesList: any[] = [];
  staffList: any[] = [];
  projectFormError = '';
  isSavingProject = false;
  projectForm: any = { project_name: '', service_id: null, staff_id: null, payment_plan: 'one_time', price: 0, total_price_quoted: 0, payment_type: 'Advance', payment_mode: 'UPI', start_date: '', end_date: '', domain_name: '', domain_expiry: '', hosting_provider: '', hosting_expiry: '', project_notes: '' };

  newClient = {
    name: '',
    company_name: '',
    phone: '',
    email: '',
    gst: '',
    notes: '',
  };

  ngOnInit(): void {
    this.loadClients();
  }

  loadClients(): void {
    this.api.getClients().subscribe({
      next: (res) => {
        this.clients = res;
        this.cdr.markForCheck();
      },
    });
  }

  get filteredClients(): any[] {
    const q = (this.localSearch || this.searchQuery).trim().toLowerCase();
    if (!q) return this.clients;
    return this.clients.filter((c) =>
      [c.name, c.company_name, c.phone, c.email, c.gst, c.notes].some((v) =>
        (v || '').toString().toLowerCase().includes(q)
      )
    );
  }

  get clientTotalQuoted(): number {
    return (this.selectedClientHistory?.projects || []).reduce(
      (sum: number, p: any) => sum + (Number(p.total_price_quoted || p.price) || 0),
      0
    );
  }

  get clientTotalPaid(): number {
    return (this.selectedClientHistory?.billings || [])
      .filter((b: any) => b.status === 'paid')
      .reduce((sum: number, b: any) => sum + (Number(b.amount) || 0), 0);
  }

  get clientTotalDue(): number {
    return Math.max(0, this.clientTotalQuoted - this.clientTotalPaid);
  }

      openClientModal(): void {
    this.editingClientId = null;
    this.formError = '';
    this.newClient = { name: '', company_name: '', phone: '', email: '', gst: '', notes: '' };
    this.showClientModal = true;
  }

  openEditClient(client: any): void {
    this.editingClientId = client.id;
    this.formError = '';
    const rawPhone = (client.phone || '').replace(/^\+91\s*/, '');
    this.newClient = {
      name: client.name || '',
      company_name: client.company_name || '',
      phone: rawPhone,
      email: client.email || '',
      gst: client.gst_number || client.gst || '',
      notes: client.notes || '',
    };
    this.showClientModal = true;
  }

  saveClient(): void {
    const emailVal = (this.newClient.email || '').trim();
    if (emailVal) {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(emailVal)) {
        this.formError = 'Please enter a valid email address (e.g. name@gmail.com or name@company.com).';
        return;
      }
      if (/@\d+gmail\.com$/i.test(emailVal) || /@gmai\.com$/i.test(emailVal) || /@gmial\.com$/i.test(emailVal)) {
        this.formError = 'Invalid Gmail domain detected. Did you mean @gmail.com?';
        return;
      }
      this.newClient.email = emailVal;
    }

    this.formError = '';
    const name = (this.newClient.name || '').trim();
    const email = (this.newClient.email || '').trim();

    if (!name || !this.nameRegex.test(name)) {
      this.formError = 'Client name can only contain letters and spaces.';
      return;
    }
    if (email && !this.emailRegex.test(email)) {
      this.formError = 'Please enter a valid email address (e.g. name@gmail.com).'; alert(this.formError);
      return;
    }

    const payload = {
      name,
      company_name: this.newClient.company_name?.trim() || null,
      phone: this.newClient.phone ? `+91${String(this.newClient.phone).replace(/^\+91\s*/, '')}` : null,
      email: email || null,
      gst_number: (this.newClient.gst || '').trim().toUpperCase() || null,
      notes: this.newClient.notes?.trim() || null,
    };

    this.isSubmitting = true;
    const req$ = this.editingClientId
      ? this.api.updateClient(this.editingClientId, payload)
      : this.api.createClient(payload);

    req$.subscribe({
      next: () => {
        this.isSubmitting = false;
        this.showClientModal = false;
        this.editingClientId = null;
        this.messageService.add({
          severity: 'success',
          summary: 'Saved',
          detail: 'Client saved successfully',
        });
        this.loadClients();
      },
      error: (err: any) => {
        this.isSubmitting = false;
        this.formError = this.extractApiError(err);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: this.formError,
        });
      },
    });
  }
  openClientHistory(id: number): void {
    this.api.getClient(id).subscribe({
      next: (res) => {
        this.selectedClientHistory = res;
        this.selectedClientProject = null;
        this.historyModalStep = 1;
        this.showHistoryModal = true;
        this.cdr.markForCheck();
      },
    });
  }

  markPaid(billingId: number): void {
    this.api.markBillingPaid(billingId).subscribe({
      next: () => {
        if (this.selectedClientHistory) {
          this.openClientHistory(this.selectedClientHistory.id);
        }
      },
    });
  }

    deleteClient(id: number): void {
    const target = this.clients?.find((c: any) => c.id === id);
    const label = target?.name ? `"${target.name}"` : 'this client';
    if (!confirm(`Are you sure you want to delete ${label}?`)) {
      return;
    }
    this.api.deleteClient(id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'info', summary: 'Deleted', detail: 'Client deleted' });
        this.loadClients();
      },
    });
  }
  private extractApiError(err: any): string {
    const errors = err?.error?.errors;
    if (errors && typeof errors === 'object') {
      const firstKey = Object.keys(errors)[0];
      if (firstKey && Array.isArray(errors[firstKey]) && errors[firstKey].length) {
        return errors[firstKey][0];
      }
    }
    return err?.error?.message || 'Could not save client. Please check the fields.';
  }

  getEmptyProjectForm() {
    return {
      project_name: '', service_id: null, staff_id: null, payment_plan: 'one_time',
      price: 0, total_price_quoted: 0, payment_type: 'Advance', payment_mode: 'UPI',
      start_date: '', end_date: '', domain_name: '', domain_expiry: '',
      hosting_provider: '', hosting_expiry: '', project_notes: '',
    };
  }

  ensureProjectDropdownsLoaded() {
    if (!this.servicesList.length) {
      this.api.getServices().subscribe({
        next: (res: any) => { this.servicesList = Array.isArray(res) ? res : (res?.data || []); this.cdr.detectChanges(); },
        error: () => {},
      });
    }
    if (!this.staffList.length) {
      this.api.getStaff().subscribe({
        next: (res: any) => { this.staffList = Array.isArray(res) ? res : (res?.data || []); this.cdr.detectChanges(); },
        error: () => {},
      });
    }
  }

  openAddProjectForm() {
    this.ensureProjectDropdownsLoaded();
    this.editingProjectId = null;
    this.projectForm = this.getEmptyProjectForm();
    this.projectFormError = '';
    this.projectMode = 'form';
  }

  openViewProject(p: any) {
    this.selectedClientProject = p;
    this.projectMode = 'view';
  }

  openEditProject(p: any) {
    this.ensureProjectDropdownsLoaded();
    this.selectedClientProject = p;
    this.editingProjectId = p.id;
    this.projectFormError = '';
    this.projectForm = {
      project_name: p.project_name || '',
      service_id: p.service_id || p.service?.id || null,
      staff_id: p.staff_id || p.staff?.id || null,
      payment_plan: p.payment_plan || 'one_time',
      price: p.price ?? 0,
      total_price_quoted: p.total_price_quoted ?? p.price ?? 0,
      payment_type: p.payment_type || 'Advance',
      payment_mode: p.payment_mode || 'UPI',
      start_date: p.start_date ? String(p.start_date).slice(0, 10) : '',
      end_date: p.end_date ? String(p.end_date).slice(0, 10) : '',
      domain_name: p.domain_name || '',
      domain_expiry: p.domain_expiry ? String(p.domain_expiry).slice(0, 10) : '',
      hosting_provider: p.hosting_provider || '',
      hosting_expiry: p.hosting_expiry ? String(p.hosting_expiry).slice(0, 10) : '',
      project_notes: p.project_notes || '',
    };
    this.projectMode = 'form';
  }

  backToProjectList() {
    this.projectMode = 'list';
    this.projectFormError = '';
  }

  saveClientProject() {
    this.projectFormError = '';
    if (!this.selectedClientHistory?.id) return;
    if (!this.projectForm.project_name?.trim()) {
      this.projectFormError = 'Project name is required.';
      return;
    }
    if (!this.projectForm.service_id) {
      this.projectFormError = 'Please select a service.';
      return;
    }
    if (this.projectForm.start_date && this.projectForm.end_date && this.projectForm.end_date < this.projectForm.start_date) {
      this.projectFormError = 'End date must be on or after start date.';
      return;
    }

    const payload = {
      ...this.projectForm,
      client_id: this.selectedClientHistory.id,
      project_name: this.projectForm.project_name.trim(),
      service_id: this.projectForm.service_id ? Number(this.projectForm.service_id) : null,
      staff_id: this.projectForm.staff_id ? Number(this.projectForm.staff_id) : null,
      start_date: this.projectForm.start_date || null,
      end_date: this.projectForm.end_date || null,
      domain_name: this.projectForm.domain_name || null,
      domain_expiry: this.projectForm.domain_expiry || null,
      hosting_provider: this.projectForm.hosting_provider || null,
      hosting_expiry: this.projectForm.hosting_expiry || null,
      project_notes: this.projectForm.project_notes || null,
    };

    this.isSavingProject = true;
    const req$ = this.editingProjectId
      ? this.api.updateProject(this.editingProjectId, payload)
      : this.api.createProject(payload);

    req$.subscribe({
     next: (res: any) => {
        const saved = res?.data || res;
        const merged = { ...this.selectedClientProject, ...payload, ...saved };
        if (!this.selectedClientHistory.projects) this.selectedClientHistory.projects = [];
        if (this.editingProjectId) {
          this.selectedClientHistory.projects = this.selectedClientHistory.projects.map((x: any) =>
            x.id === this.editingProjectId ? { ...x, ...merged } : x
          );
        } else {
          this.selectedClientHistory.projects = [merged, ...this.selectedClientHistory.projects];
        }
        this.selectedClientProject = merged;
        this.isSavingProject = false;
        this.projectMode = 'list';
        this.messageService.add({ severity: 'success', summary: 'Saved', detail: this.editingProjectId ? 'Project updated.' : 'Project added.' });
        this.cdr.detectChanges();
      },
    
      error: (err: any) => {
        this.isSavingProject = false;
        this.projectFormError = err?.error?.message || 'Failed to save project.';
        this.cdr.detectChanges();
      },
    });
  }

    selectedBillingProjectId: number | null = null;

  getBillingsForProject(p: any): any[] {
    const billings = this.selectedClientHistory?.billings || [];
    return billings
      .filter((b: any) =>
        (b.project_id != null && p.id != null && Number(b.project_id) === Number(p.id)) ||
        (b.project_id == null && p.service_id != null && b.service_id != null && Number(b.service_id) === Number(p.service_id))
      )
      .sort((a: any, b: any) => {
        const da = new Date(a.paid_at || a.billing_date || a.renewal_date || 0).getTime();
        const db = new Date(b.paid_at || b.billing_date || b.renewal_date || 0).getTime();
        if (db !== da) return db - da;
        return (Number(b.id) || 0) - (Number(a.id) || 0);
      });
  }

      selectedProjectDetail: any = null;
    editingBillingProject: any = null;
  editingPaymentEntry: any = null;

  paymentEntryForm: any = { amount: '', status: 'pending', billing_date: '', renewal_date: '', notes: '' };

  openAddPaymentModal(p: any): void {
    this.editingPaymentEntry = { isNew: true, project: p };
    const bills = this.getBillingsForProject(p);
    const lastBill = bills && bills.length > 0 ? bills[0] : null;
    const lastPaidDate = lastBill?.paid_at ? String(lastBill.paid_at).slice(0, 10) : '';
    const startDate = lastPaidDate || p.start_date || new Date().toISOString().slice(0, 10);
    const freq = lastBill?.frequency || p.frequency || p.billing_cycle || 'monthly';
    const nextDue = this.calcNextDueDate(startDate, freq);
    this.paymentEntryForm = {
      amount: '',
      status: 'Partial Paid',
      frequency: freq,
      billing_date: startDate,
      renewal_date: nextDue || '',
      paid_at: '',
      notes: ''
    };
  }

  openEditPaymentEntry(b: any, p: any): void {
    this.editingPaymentEntry = { isNew: false, entry: b, project: p };
    this.paymentEntryForm = {
      amount: b.amount ?? '',
      status: b.status || 'pending',
      billing_date: b.billing_date || '',
      renewal_date: b.renewal_date || '',
      notes: b.notes || ''
    };
  }

  savePaymentEntry(): void {
    if (!this.editingPaymentEntry) return;
    const f: any = this.paymentEntryForm;
    if (f.amount === '' || f.amount === null || isNaN(Number(f.amount))) {
      this.messageService.add({ severity: 'warn', summary: 'Required', detail: 'Please enter payment amount.' });
      return;
    }
    const isPaidStatus = ['paid', 'full paid', 'partial paid', 'advance'].includes(String(f.status || '').toLowerCase());
    if (this.editingPaymentEntry.isNew) {
      const p = this.editingPaymentEntry.project;
      const newEntry = {
        id: Date.now(),
        client_id: this.selectedClientHistory?.id,
        service_id: p.service_id,
        project_id: p.id,
        domain_or_project: p.project_name || p.domain_name || '',
        amount: Number(f.amount),
        status: f.status || 'Advance',
        frequency: f.frequency || p.frequency || '',
        billing_date: f.billing_date || new Date().toISOString().slice(0, 10),
        renewal_date: f.renewal_date || '',
        paid_at: isPaidStatus ? (f.paid_at || new Date().toISOString().slice(0, 10)) : null,
        notes: f.notes || ''
      };
      if (!this.selectedClientHistory.billings) this.selectedClientHistory.billings = [];
      this.selectedClientHistory.billings = [newEntry, ...this.selectedClientHistory.billings];

      // Also sync Frequency & Due Date onto the project row so the table updates immediately
      if (f.frequency) p.frequency = f.frequency;
      if (f.billing_date && !p.start_date) p.start_date = f.billing_date;
      if (f.renewal_date) p.renewal_date = f.renewal_date;
      if (!p.billing_cycle && f.frequency) p.billing_cycle = f.frequency;

      this.messageService.add({ severity: 'success', summary: 'Added', detail: 'New payment added.' });
    } else {
      const b: any = this.editingPaymentEntry.entry;
      b.amount = Number(f.amount);
      b.status = f.status || 'Advance';
      b.frequency = f.frequency || b.frequency || '';
      b.billing_date = f.billing_date || b.billing_date;
      b.renewal_date = f.renewal_date || '';
      b.paid_at = isPaidStatus ? (b.paid_at || new Date().toISOString()) : null;
      b.notes = f.notes || '';
      this.selectedClientHistory.billings = [...this.selectedClientHistory.billings];
      this.messageService.add({ severity: 'success', summary: 'Updated', detail: 'Payment entry updated.' });
    }
    this.editingPaymentEntry = null;
  }
  billingEditForm: any = { amount: '', status: 'pending', billing_date: '', renewal_date: '', notes: '' };
  openBlankBillingEdit(p: any, prefill: boolean = false): void {
    this.editingBillingProject = p;
    this.billingEditForm = {
      total_price_quoted: prefill ? (p.total_price_quoted ?? '') : '',
      payment_plan: prefill ? (p.payment_plan ?? '') : '',
      payment_type: prefill ? (p.payment_type ?? '') : '',
      payment_mode: prefill ? (p.payment_mode ?? '') : '',
      start_date: prefill ? (p.start_date ?? '') : '',
      end_date: prefill ? (p.end_date ?? '') : '',
      domain_name: prefill ? (p.domain_name ?? '') : '',
      domain_expiry: prefill ? (p.domain_expiry ?? '') : '',
      hosting_provider: prefill ? (p.hosting_provider ?? '') : '',
      hosting_expiry: prefill ? (p.hosting_expiry ?? '') : '',
      amount: '',
      status: 'pending',
      billing_date: '',
      renewal_date: '',
      notes: ''
    };
  }
  saveBlankBillingEdit(): void {
    if (!this.editingBillingProject) return;
    const p = this.editingBillingProject;
    const f = this.billingEditForm;
    if (f.total_price_quoted !== '' && f.total_price_quoted !== null) p.total_price_quoted = Number(f.total_price_quoted);
    if (f.payment_plan) p.payment_plan = f.payment_plan;
    if (f.payment_type) p.payment_type = f.payment_type;
    if (f.payment_mode) p.payment_mode = f.payment_mode;
    if (f.start_date) p.start_date = f.start_date;
    if (f.end_date) p.end_date = f.end_date;
    if (f.domain_name) p.domain_name = f.domain_name;
    if (f.domain_expiry) p.domain_expiry = f.domain_expiry;
    if (f.hosting_provider) p.hosting_provider = f.hosting_provider;
    if (f.hosting_expiry) p.hosting_expiry = f.hosting_expiry;
    if (f.amount !== '' && f.amount !== null) {
      const entry = {
        id: Date.now(),
        client_id: this.selectedClientHistory?.id,
        service_id: p.service_id,
        project_id: p.id,
        domain_or_project: p.project_name || p.domain_name || '',
        amount: Number(f.amount),
        status: f.status || 'pending',
        billing_date: f.billing_date || new Date().toISOString().slice(0, 10),
        renewal_date: f.renewal_date || '',
        paid_at: f.status === 'paid' ? new Date().toISOString() : null,
        notes: f.notes || ''
      };
      if (!this.selectedClientHistory.billings) this.selectedClientHistory.billings = [];
      this.selectedClientHistory.billings = [entry, ...this.selectedClientHistory.billings];
    }
    this.editingBillingProject = null;
    this.messageService.add({ severity: 'success', summary: 'Saved', detail: 'Details updated successfully.' });
  }

  openProjectBillingDetail(p: any): void {
    this.selectedProjectDetail = p;
  }

  getProjectQuoted(p: any): number {
    const quoted = Number(p?.total_price_quoted ?? p?.price ?? 0) || 0;
    return quoted > 0 ? quoted : this.getProjectPaid(p);
  }

  getProjectPaid(p: any): number {
    const bills = this.getBillingsForProject(p);
    return bills
      .filter((b: any) => ['paid', 'full paid', 'partial paid', 'advance'].includes((b.status || '').toString().trim().toLowerCase()))
      .reduce((sum: number, b: any) => sum + (Number(b.amount) || 0), 0);
  }

  getProjectPending(p: any): number {
    return Math.max(0, this.getProjectQuoted(p) - this.getProjectPaid(p));
  }

  downloadProjectPdf(p: any, mode: 'info' | 'invoice'): void {
    const client = this.selectedClientHistory || {};
    const bills = this.getBillingsForProject(p);
    const quoted = this.getProjectQuoted(p).toFixed(2);
    const paid = this.getProjectPaid(p).toFixed(2);
    const pending = this.getProjectPending(p).toFixed(2);
    const title = mode === 'invoice' ? 'INVOICE' : 'PROJECT & PAYMENT INFO';
    const win = window.open('', '_blank', 'width=850,height=700');
    if (!win) return;
    const rows = bills.length
      ? bills.map((b: any) => `<tr><td>${b.billing_date || '-'}</td><td>${b.paid_at || '-'}</td><td>Rs. ${Number(b.amount || 0).toFixed(2)}</td><td>${(b.status || 'pending').toUpperCase()}</td><td>${b.notes || '-'}</td></tr>`).join('')
      : '<tr><td colspan="5">No installment/payment records logged yet.</td></tr>';
    win.document.write(
      `<html><head><title>${title} - ${p.project_name || 'Project'}</title>` +
      `<style>body{font-family:Arial,sans-serif;padding:24px;color:#0f172a}h1{margin:0 0 4px}table{width:100%;border-collapse:collapse;margin-top:12px}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left;font-size:13px}th{background:#f1f5f9}.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0;font-size:13px}.box{display:flex;gap:12px;margin:14px 0}.kpi{flex:1;border:1px solid #cbd5e1;padding:10px;border-radius:6px}</style></head><body>` +
      `<h1>TANTRATA SOLUTION PVT LTD.</h1><div style="color:#475569;font-size:13px;">${title}</div><hr>` +
      `<div class="grid"><div><strong>Client:</strong> ${client.name || '-'}</div><div><strong>Phone:</strong> ${client.phone || '-'}</div>` +
      `<div><strong>Project:</strong> ${p.project_name || '-'}</div><div><strong>Service:</strong> ${p.service?.name || '-'}</div>` +
      `<div><strong>Payment Plan:</strong> ${p.payment_plan || 'One Time'}</div><div><strong>Payment Method:</strong> ${p.payment_mode || p.payment_type || '-'}</div>` +
      `<div><strong>Start Date:</strong> ${p.start_date || '-'}</div><div><strong>Due / End Date:</strong> ${p.end_date || '-'}</div>` +
      `<div><strong>Domain:</strong> ${p.domain_name || '-'} (Expiry: ${p.domain_expiry || '-'})</div>` +
      `<div><strong>Hosting:</strong> ${p.hosting_provider || '-'} (Expiry: ${p.hosting_expiry || '-'})</div></div>` +
      `<div class="box"><div class="kpi"><strong>Total Quoted</strong><br>Rs. ${quoted}</div><div class="kpi"><strong>Total Paid</strong><br>Rs. ${paid}</div><div class="kpi"><strong>Pending / Due</strong><br>Rs. ${pending}</div></div>` +
      `<h3>Payment &amp; Installment History</h3><table><thead><tr><th>Bill / Due Date</th><th>Paid Date</th><th>Amount</th><th>Status</th><th>Notes</th></tr></thead><tbody>${rows}</tbody></table>` +
      `<script>window.onload=function(){window.print();}</script></body></html>`
    );
    win.document.close();
  }

  get sortedClientProjects(): any[] {
    const list = this.selectedClientHistory?.projects || [];
    return [...list].sort((a: any, b: any) => (b.id || 0) - (a.id || 0));
  }

  deleteClientProject(p: any) {
    const name = p.project_name || ('Project #' + p.id);
    if (!confirm(`Are you sure you want to delete "${name}"?`)) {
      return;
    }
    this.api.deleteProject(p.id).subscribe({
      next: () => {
        if (this.selectedClientHistory?.projects) {
          this.selectedClientHistory.projects = this.selectedClientHistory.projects.filter((x: any) => x.id !== p.id);
        }
        if (this.selectedClientProject?.id === p.id) {
          this.selectedClientProject = null;
          this.projectMode = 'list';
        }
        this.messageService.add({ severity: 'success', summary: 'Deleted', detail: `"${name}" deleted.` });
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err?.error?.message || 'Failed to delete project.' });
        this.cdr.detectChanges();
      },
    });
  }

  toggleClientRow(c: any): void {
    this.expandedClientId = this.expandedClientId === c.id ? null : c.id;
  }

  toggleProjectRow(p: any): void {
    this.expandedProjectId = this.expandedProjectId === p.id ? null : p.id;
  }

  get filteredClientProjects(): any[] {
    const list = this.sortedClientProjects || [];
    const q = (this.projectSearch || '').trim().toLowerCase();
    if (!q) return list;
    return list.filter((p: any) =>
      (p.project_name || '').toLowerCase().includes(q) ||
      (p.service?.name || '').toLowerCase().includes(q)
    );
  }

  calcNextDueDate(startDate: string, freq?: string): string {
    if (!startDate) return '';
    const parts = startDate.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return '';
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    const f = (freq || '').toLowerCase();
    if (f.includes('year')) {
      d.setFullYear(d.getFullYear() + 1);
    } else if (f.includes('month')) {
      d.setMonth(d.getMonth() + 1);
    } else {
      return '';
    }
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  onPaymentStartDateChange(): void {
    const start = this.paymentEntryForm?.billing_date;
    const freq = (this.paymentEntryForm?.frequency || '').toLowerCase();
    if (!start || freq === 'custom') return;
    const d = new Date(start + 'T00:00:00');
    if (isNaN(d.getTime())) return;
    if (freq === 'monthly') {
      d.setMonth(d.getMonth() + 1);
    } else if (freq === 'yearly') {
      d.setFullYear(d.getFullYear() + 1);
    } else if (freq === 'one_time') {
      this.paymentEntryForm.renewal_date = start;
      return;
    }
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    this.paymentEntryForm.renewal_date = `${yyyy}-${mm}-${dd}`;
  }


  getProjectServiceType(p: any): string {
    const direct = p?.service?.service_name || p?.service?.name || p?.service_name || p?.service_type;
    if (direct) return direct;

    const serviceId = p?.service_id ?? p?.service?.id;
    if (serviceId != null && Array.isArray(this.servicesList)) {
      const match = this.servicesList.find((s: any) => Number(s.id) === Number(serviceId));
      if (match) return match.service_name || match.name || match.title || '-';
    }
    return '-';
  }

  getProjectFrequency(p: any): string {
    const bills = this.getBillingsForProject(p);
    const latestBill = bills?.[0];
    return (
      p?.frequency ||
      p?.billing_cycle ||
      p?.payment_plan ||
      latestBill?.frequency ||
      latestBill?.billing_cycle ||
      '-'
    );
  }
}
