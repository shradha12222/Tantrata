import { Component, OnInit, inject, ChangeDetectorRef, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-services',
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
  templateUrl: './services.component.html',
  styleUrl: './services.component.scss',
})
export class ServicesComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);
  private messageService = inject(MessageService);

  @Input() searchQuery = '';
  localSearch = '';
  services: any[] = [];

  get filteredServices(): any[] {
    const q = (this.localSearch || this.searchQuery).trim().toLowerCase();
    if (!q) return this.services;
    return this.services.filter((s) =>
      [s.name, s.billing_cycle].some((v) => (v || '').toString().toLowerCase().includes(q))
    );
  }
  showServiceModal = false;
  isSubmitting = false;
  editingServiceId: number | null = null;
  newService = { name: '', default_price: 0, billing_cycle: 'yearly', is_active: true };
  cycleOptions = [
    { label: 'One Time', value: 'one_time' },
    { label: 'Monthly', value: 'monthly' },
    { label: 'Yearly', value: 'yearly' },
  ];
  statusOptions = [
    { label: 'Active', value: true },
    { label: 'Inactive', value: false },
  ];

  ngOnInit(): void {
    this.loadServices();
  }

  loadServices(): void {
    this.api.getServices().subscribe({
      next: (res) => {
        this.services = res;
        this.cdr.markForCheck();
      },
    });
  }

  openServiceModal(): void {
    this.editingServiceId = null;
    this.newService = { name: '', default_price: 0, billing_cycle: 'yearly', is_active: true };
    this.showServiceModal = true;
  }

  openViewEditService(s: any): void {
    this.editingServiceId = s.id;
    this.newService = {
      name: s.name || '',
      default_price: Number(s.default_price) || 0,
      billing_cycle: s.billing_cycle || 'yearly',
      is_active: s.is_active !== false,
    };
    this.showServiceModal = true;
  }

  saveService(): void {
    if (this.isSubmitting || !this.newService.name.trim()) return;
    this.isSubmitting = true;
    const req$ = this.editingServiceId
      ? this.api.updateService(this.editingServiceId, this.newService)
      : this.api.createService(this.newService);

    req$.subscribe({
      next: () => {
        this.isSubmitting = false;
        this.showServiceModal = false;
        this.api.logActivity({
          module: 'services',
          action_type: this.editingServiceId ? 'Service Updated' : 'Service Added',
          description: `${this.editingServiceId ? 'Updated' : 'Added'} service "${this.newService.name}"`,
        });
        this.messageService.add({ severity: 'success', summary: 'Saved', detail: this.editingServiceId ? 'Service updated' : 'Service created' });
        this.loadServices();
      },
      error: () => (this.isSubmitting = false),
    });
  }

  deleteService(id: number): void {
    const target = this.services?.find((s: any) => s.id === id);
    const label = target?.name ? `"${target.name}"` : 'this service';
    if (!confirm(`Are you sure you want to delete ${label}?`)) {
      return;
    }
    this.confirmDeleteService(id);
  }

  private confirmDeleteService(id: number): void {
    const target = this.services?.find((s: any) => s.id === id);
    this.api.deleteService(id).subscribe({
      next: () => {
        this.api.logActivity({
          module: 'services',
          action_type: 'Service Deleted',
          description: `Deleted service "${target?.name || '#' + id}"`,
        });
        this.messageService.add({ severity: 'info', summary: 'Deleted', detail: 'Service deleted' });
        this.loadServices();
      },
    });
  }
}
