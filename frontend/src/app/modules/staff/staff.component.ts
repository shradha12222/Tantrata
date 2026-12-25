import { Component, OnInit, inject, ChangeDetectorRef, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-staff',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    TableModule,
    TagModule,
  ],
  templateUrl: './staff.component.html',
  styleUrl: './staff.component.scss',
})
export class StaffComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);
  private messageService = inject(MessageService);

  @Input() searchQuery = '';
  localSearch = '';
  staff: any[] = [];

  get filteredStaff(): any[] {
    const q = (this.localSearch || this.searchQuery).trim().toLowerCase();
    if (!q) return this.staff;
    return this.staff.filter((st) =>
      [st.name, st.phone, st.email, st.role].some((v) => (v || '').toString().toLowerCase().includes(q))
    );
  }
  showStaffModal = false;
  isSubmitting = false;
  formError = '';
  showPassword = false;
  showConfirmPassword = false;
  editingStaffId: number | null = null;
  newStaff = { name: '', phone: '', email: '', password: '', password_confirmation: '', role: 'staff', is_active: true };

  roleOptions = [
    { label: 'Super Admin', value: 'super_admin' },
    { label: 'Admin', value: 'admin' },
    { label: 'Staff', value: 'staff' },
  ];

  statusOptions = [
    { label: 'Active', value: true },
    { label: 'Inactive', value: false },
  ];

  ngOnInit(): void {
    this.loadStaff();
  }

  loadStaff(): void {
    this.api.getStaff().subscribe({
      next: (res) => {
        this.staff = res;
        this.cdr.markForCheck();
      },
    });
  }

  openStaffModal(): void {
    this.editingStaffId = null;
    this.formError = '';
    this.showPassword = false;
    this.showConfirmPassword = false;
    this.newStaff = { name: '', phone: '', email: '', password: '', password_confirmation: '', role: 'staff', is_active: true };
    this.showStaffModal = true;
  }

  openViewEditStaff(st: any): void {
    this.editingStaffId = st.id;
    this.newStaff = {
      name: st.name || '',
      phone: (st.phone || '').replace(/^\+91\s*/, ''),
      email: st.email || '',
      password: '',
      password_confirmation: '',
      role: st.role || 'staff',
      is_active: st.is_active !== false,
    };
    this.showStaffModal = true;
  }

  saveStaff(): void {
    if (this.isSubmitting) return;
    this.formError = '';
    if (!this.newStaff.name.trim()) {
      this.formError = 'Staff name is required.';
      return;
    }
    if (this.newStaff.phone && !/^[6-9]\d{9}$/.test(this.newStaff.phone)) {
      this.formError = 'Phone number must be a valid 10-digit Indian mobile number.';
      return;
    }
    if (this.newStaff.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.newStaff.email)) {
      this.formError = 'Please enter a valid email address.';
      return;
    }
    if (!this.editingStaffId && (!this.newStaff.password || this.newStaff.password.length < 6)) {
      this.formError = 'Password must be at least 6 characters.';
      return;
    }
    if (!this.editingStaffId && this.newStaff.password !== this.newStaff.password_confirmation) {
      this.formError = 'Password and Confirm Password do not match.';
      return;
    }
    this.isSubmitting = true;
    const payload: any = {
      name: this.newStaff.name.trim(),
      phone: this.newStaff.phone ? `+91${this.newStaff.phone.replace(/^\+91\s*/, '')}` : null,
      email: this.newStaff.email || null,
      role: this.newStaff.role,
      is_active: this.newStaff.is_active,
    };
    if (this.newStaff.password) {
      payload.password = this.newStaff.password;
      payload.password_confirmation = this.newStaff.password_confirmation;
    }

    const req$ = this.editingStaffId
      ? this.api.updateStaff(this.editingStaffId, payload)
      : this.api.createStaff(payload);

    req$.subscribe({
      next: () => {
        this.isSubmitting = false;
        this.showStaffModal = false;
        this.api.logActivity({
          module: 'staff',
          action_type: this.editingStaffId ? 'Staff Updated' : 'Staff Added',
          description: `${this.editingStaffId ? 'Updated' : 'Added'} staff member "${payload.name}" (${payload.role})`,
        });
        this.messageService.add({ severity: 'success', summary: 'Saved', detail: this.editingStaffId ? 'Staff updated' : 'Staff created' });
        this.loadStaff();
      },
      error: () => (this.isSubmitting = false),
    });
  }

  deleteStaff(id: number): void {
    const target = this.staff?.find((s: any) => s.id === id);
    const label = target?.name ? `"${target.name}"` : 'this staff member';
    if (!confirm(`Are you sure you want to delete ${label}?`)) {
      return;
    }
    this.api.deleteStaff(id).subscribe({
      next: () => {
        this.api.logActivity({
          module: 'staff',
          action_type: 'Staff Deleted',
          description: `Deleted staff member ${label}`,
        });
        this.messageService.add({ severity: 'info', summary: 'Deleted', detail: 'Staff deleted' });
        this.loadStaff();
      },
    });
  }
}
