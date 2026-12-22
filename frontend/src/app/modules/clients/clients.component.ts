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
  isSubmitting = false;
  formError = '';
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
    this.formError = '';
    this.newClient = { name: '', company_name: '', phone: '', email: '', gst: '', notes: '' };
    this.showClientModal = true;
  }

  addClient(): void {
    if (this.isSubmitting) return;
    this.formError = '';
    if (!this.newClient.name.trim()) {
      this.formError = 'Client name is required.';
      return;
    }
    if (this.newClient.phone && !/^[6-9]\d{9}$/.test(this.newClient.phone)) {
      this.formError = 'Phone number must be a valid 10-digit Indian mobile number.';
      return;
    }
    if (this.newClient.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.newClient.email)) {
      this.formError = 'Please enter a valid email address.';
      return;
    }
    this.isSubmitting = true;
    this.api.createClient({
      name: this.newClient.name.trim(),
      company_name: this.newClient.company_name || null,
      phone: this.newClient.phone ? `+91${this.newClient.phone.replace(/^\+91\s*/, '')}` : null,
      email: this.newClient.email || null,
      gst: this.newClient.gst ? this.newClient.gst.toUpperCase() : null,
      notes: this.newClient.notes || null,
    }).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.showClientModal = false;
        this.messageService.add({ severity: 'success', summary: 'Saved', detail: 'Client created successfully' });
        this.loadClients();
      },
      error: () => (this.isSubmitting = false),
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
    this.api.deleteClient(id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'info', summary: 'Deleted', detail: 'Client deleted' });
        this.loadClients();
      },
    });
  }
}
