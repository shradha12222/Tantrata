import { Component, OnInit, inject, ChangeDetectorRef, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { SelectModule } from 'primeng/select';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-billings',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InputTextModule, TableModule, TagModule, SelectModule],
  templateUrl: './billings.component.html',
  styleUrl: './billings.component.scss',
})
export class BillingsComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  @Input() searchQuery = '';
  localSearch = '';
  frequencyFilter: 'all' | 'monthly' | 'yearly' | 'one_time' | 'custom' = 'all';

  billings: any[] = [];
  clients: any[] = [];
  projects: any[] = [];
  expandedClientId: number | null = null;

  billingFilter = 'all';
  filterOptions = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'Paid', value: 'paid' },
    { label: 'Overdue', value: 'overdue' },
  ];

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loadBillings();
    this.api.getClients().subscribe({
      next: (res: any) => {
        this.clients = Array.isArray(res) ? res : (res?.data || []);
        this.cdr.markForCheck();
      },
    });
    this.api.getProjects().subscribe({
      next: (res: any) => {
        this.projects = Array.isArray(res) ? res : (res?.data || []);
        this.cdr.markForCheck();
      },
    });
  }

  loadBillings(): void {
    this.api.getBillings(this.billingFilter).subscribe({
      next: (res: any) => {
        this.billings = Array.isArray(res) ? res : (res?.data || []);
        this.cdr.markForCheck();
      },
    });
  }

  markPaid(id: number): void {
    const bill = this.billings.find((b: any) => b.id === id);
    this.api.markBillingPaid(id).subscribe({
      next: () => {
        this.api.logActivity({
          module: 'billing',
          action_type: 'Payment Recorded',
          description: `Marked bill #${id} (${bill?.domain_or_project || 'Service'}) as Paid (₹${Number(bill?.amount || 0).toFixed(2)})`,
        });
        this.loadAll();
      },
    });
  }

  toggleClient(clientId: number): void {
    this.expandedClientId = this.expandedClientId === clientId ? null : clientId;
  }

  get clientGroups(): any[] {
    const map = new Map<number, any>();

    for (const c of this.clients) {
      map.set(c.id, {
        client: c,
        projects: [],
        billings: [],
        totalQuoted: 0,
        totalPaid: 0,
        totalPending: 0,
      });
    }

    for (const p of this.projects) {
      const cid = p.client_id || p.client?.id;
      if (!cid) continue;
      if (!map.has(cid)) {
        map.set(cid, {
          client: p.client || { id: cid, name: 'Client #' + cid },
          projects: [],
          billings: [],
          totalQuoted: 0,
          totalPaid: 0,
          totalPending: 0,
        });
      }
      const g = map.get(cid);
      g.projects.push(p);
      const quoted = Number(p.total_amount ?? p.price ?? 0) || 0;
      const paid = Number(p.paid_amount ?? 0) || 0;
      g.totalQuoted += quoted;
      g.totalPaid += paid;
      g.totalPending += Math.max(0, quoted - paid);
    }

    for (const b of this.billings) {
      const cid = b.client_id || b.client?.id;
      if (!cid) continue;
      if (!map.has(cid)) {
        map.set(cid, {
          client: b.client || { id: cid, name: 'Client #' + cid },
          projects: [],
          billings: [],
          totalQuoted: 0,
          totalPaid: 0,
          totalPending: 0,
        });
      }
      map.get(cid).billings.push(b);
    }

    let groups = Array.from(map.values()).filter(
      (g) => g.projects.length > 0 || g.billings.length > 0 || this.billingFilter === 'all'
    );

    const q = (this.localSearch || this.searchQuery).trim().toLowerCase();
    if (q) {
      groups = groups.filter(
        (g) =>
          (g.client?.name || '').toLowerCase().includes(q) ||
          (g.client?.company_name || '').toLowerCase().includes(q) ||
          g.projects.some((p: any) => (p.project_name || '').toLowerCase().includes(q)) ||
          g.billings.some((b: any) => (b.domain_or_project || b.service?.name || '').toLowerCase().includes(q))
      );
    }

    if (this.frequencyFilter !== 'all') {
      groups = groups.filter((g) =>
        g.projects.some((p: any) => {
          const plan = (p.payment_plan || 'one_time').toLowerCase();
          return plan === this.frequencyFilter;
        })
      );
    }

    if (this.billingFilter === 'pending') {
      return groups.filter((g) => g.totalPending > 0 || g.billings.some((b: any) => b.status !== 'paid'));
    }
    if (this.billingFilter === 'paid') {
      return groups.filter((g) => (g.totalQuoted > 0 && g.totalPending === 0) || g.billings.some((b: any) => b.status === 'paid'));
    }
    return groups;
  }
}