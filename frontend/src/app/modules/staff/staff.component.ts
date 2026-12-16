import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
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

  staff: any[] = [];
  showStaffModal = false;
  isSubmitting = false;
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
    if (this.isSubmitting || !this.newStaff.name.trim()) return;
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
        this.loadStaff();
      },
      error: () => (this.isSubmitting = false),
    });
  }

  deleteStaff(id: number): void {
    this.api.deleteStaff(id).subscribe({
      next: () => this.loadStaff(),
    });
  }
}
