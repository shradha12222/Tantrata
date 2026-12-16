import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { SelectModule } from 'primeng/select';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-billings',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, TableModule, TagModule, SelectModule],
  templateUrl: './billings.component.html',
  styleUrl: './billings.component.scss',
})
export class BillingsComponent implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  billings: any[] = [];
  billingFilter = 'all';
  filterOptions = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'Paid', value: 'paid' },
    { label: 'Overdue', value: 'overdue' },
  ];

  ngOnInit(): void {
    this.loadBillings();
  }

  loadBillings(): void {
    this.api.getBillings(this.billingFilter).subscribe({
      next: (res) => {
        this.billings = res;
        this.cdr.markForCheck();
      },
    });
  }

  markPaid(id: number): void {
    this.api.markBillingPaid(id).subscribe({
      next: () => this.loadBillings(),
    });
  }
}
