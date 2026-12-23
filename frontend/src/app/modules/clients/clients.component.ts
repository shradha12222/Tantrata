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
    this.formError = '';
    const name = (this.newClient.name || '').trim();
    const email = (this.newClient.email || '').trim();

    if (!name || !this.nameRegex.test(name)) {
      this.formError = 'Client name can only contain letters and spaces.';
      return;
    }
    if (email && !this.emailRegex.test(email)) {
      this.formError = 'Please enter a valid email address.';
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
}
