import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from './services/api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private api = inject(ApiService);

  activeTab: 'dashboard' | 'clients' | 'services' | 'billings' = 'dashboard';
  errorMsg = '';
  showClientModal = false;
  showHistoryModal = false;
  selectedClientHistory: any = null;
  searchQuery = '';

  dashboard: any = null;
  clients: any[] = [];
  services: any[] = [];
  billings: any[] = [];
  billingFilter = 'all';

  newClient = {
    name: '',
    company_name: '',
    phone: '',
    email: '',
    notes: '',
    service_id: 0,
    domain_or_project: '',
    amount: 0,
    billing_date: new Date().toISOString().slice(0, 10),
    renewal_date: '',
  };
  newService = { name: '', default_price: 0, billing_cycle: 'yearly' };
  newBilling = {
    client_id: 0,
    service_id: 0,
    domain_or_project: '',
    amount: 0,
    billing_date: new Date().toISOString().slice(0, 10),
    renewal_date: '',
    status: 'pending',
  };

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.errorMsg = '';
    this.api.getDashboard().subscribe({
      next: (res) => (this.dashboard = res),
      error: () => (this.errorMsg = 'Cannot connect to Laravel API at http://127.0.0.1:8000/api. Make sure MySQL and "php artisan serve" are running.'),
    });
    this.api.getClients().subscribe({
      next: (res) => {
        this.clients = res;
        if (res.length && !this.newBilling.client_id) {
          this.newBilling.client_id = res[0].id;
        }
      },
    });
    this.api.getServices().subscribe({
      next: (res) => {
        this.services = res;
        if (res.length && !this.newBilling.service_id) {
          this.newBilling.service_id = res[0].id;
          this.newBilling.amount = Number(res[0].default_price) || 0;
        }
      },
    });
    this.loadBillings();
  }

  loadBillings(): void {
    this.api.getBillings(this.billingFilter).subscribe({
      next: (res) => (this.billings = res),
    });
  }

  onServiceChange(): void {
    const svc = this.services.find((s) => s.id === Number(this.newBilling.service_id));
    if (svc) {
      this.newBilling.amount = Number(svc.default_price) || 0;
    }
  }

  openClientModal(): void {
    this.newClient = {
      name: '',
      company_name: '',
      phone: '',
      email: '',
      notes: '',
      service_id: this.services.length ? this.services[0].id : 0,
      domain_or_project: '',
      amount: this.services.length ? Number(this.services[0].default_price) || 0 : 0,
      billing_date: new Date().toISOString().slice(0, 10),
      renewal_date: '',
    };
    this.showClientModal = true;
  }

  onClientServiceChange(): void {
    const svc = this.services.find((s) => s.id === Number(this.newClient.service_id));
    if (svc) {
      this.newClient.amount = Number(svc.default_price) || 0;
    }
  }

  addClient(): void {
    if (!this.newClient.name.trim()) return;
    const clientPayload = {
      name: this.newClient.name.trim(),
      company_name: this.newClient.company_name || null,
      phone: this.newClient.phone || null,
      email: this.newClient.email || null,
      notes: this.newClient.notes || null,
    };

    this.api.createClient(clientPayload).subscribe({
      next: (createdClient) => {
        const svcId = Number(this.newClient.service_id);
        if (svcId > 0) {
          this.api.createBilling({
            client_id: createdClient.id,
            service_id: svcId,
            domain_or_project: this.newClient.domain_or_project || null,
            amount: Number(this.newClient.amount) || 0,
            billing_date: this.newClient.billing_date,
            renewal_date: this.newClient.renewal_date || null,
            status: 'pending',
          }).subscribe({
            next: () => {
              this.showClientModal = false;
              this.loadAll();
            },
          });
        } else {
          this.showClientModal = false;
          this.loadAll();
        }
      },
    });
  }

  addService(): void {
    if (!this.newService.name.trim()) return;
    this.api.createService(this.newService).subscribe({
      next: () => {
        this.newService = { name: '', default_price: 0, billing_cycle: 'yearly' };
        this.loadAll();
      },
    });
  }

  addBilling(): void {
    if (!this.newBilling.client_id || !this.newBilling.service_id) return;
    const payload = {
      ...this.newBilling,
      client_id: Number(this.newBilling.client_id),
      service_id: Number(this.newBilling.service_id),
      renewal_date: this.newBilling.renewal_date || null,
    };
    this.api.createBilling(payload).subscribe({
      next: () => {
        this.newBilling.domain_or_project = '';
        this.loadAll();
      },
    });
  }

  markPaid(id: number): void {
    this.api.markBillingPaid(id).subscribe({
      next: () => {
        this.loadAll();
        if (this.showHistoryModal && this.selectedClientHistory) {
          this.openClientHistory(this.selectedClientHistory.id);
        }
      },
    });
  }

  openClientHistory(id: number): void {
    this.api.getClient(id).subscribe({
      next: (res) => {
        this.selectedClientHistory = res;
        this.showHistoryModal = true;
      },
    });
  }

  deleteClient(id: number): void {
    this.api.deleteClient(id).subscribe({
      next: () => this.loadAll(),
    });
  }

  callClient(phone: string): void {
    window.open('tel:' + phone, '_self');
  }

  emailClient(email: string): void {
    window.open('mailto:' + email, '_self');
  }

  get filteredClients(): any[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) return this.clients;
    return this.clients.filter((c) =>
      [c.name, c.company_name, c.phone, c.email].some((v) =>
        (v || '').toString().toLowerCase().includes(q)
      )
    );
  }
}
