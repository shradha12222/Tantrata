import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MenuModule } from 'primeng/menu';
import { BadgeModule } from 'primeng/badge';
import { PopoverModule } from 'primeng/popover';
import { ToastModule } from 'primeng/toast';
import { MenuItem } from 'primeng/api';
import { ApiService } from './services/api.service';
import { DashboardComponent } from './modules/dashboard/dashboard.component';
import { ClientsComponent } from './modules/clients/clients.component';
import { ServicesComponent } from './modules/services/services.component';
import { ProjectsComponent } from './modules/projects/projects.component';
import { StaffComponent } from './modules/staff/staff.component';
import { BillingsComponent } from './modules/billings/billings.component';
import { NotificationsComponent } from './modules/notifications/notifications.component';
import { ActivityLogComponent } from './modules/activity-log/activity-log.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    InputTextModule,
    MenuModule,
    BadgeModule,
    PopoverModule,
    ToastModule,
    DashboardComponent,
    ClientsComponent,
    ServicesComponent,
    ProjectsComponent,
    StaffComponent,
    BillingsComponent,
    NotificationsComponent,
    ActivityLogComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  activeTab: 'dashboard' | 'clients' | 'services' | 'projects' | 'staff' | 'billings' | 'notifications' | 'activity-log' = 'dashboard';
  sidebarCollapsed = false;
  mobileDrawerOpen = false;
  searchQuery = '';
  unreadCount = 0;
  recentNotifications: any[] = [];

  sidebarItems: MenuItem[] = [
    { label: 'Dashboard', icon: 'pi pi-home', command: () => this.setTab('dashboard') },
    { label: 'Clients', icon: 'pi pi-users', command: () => this.setTab('clients') },
    { label: 'Services', icon: 'pi pi-briefcase', command: () => this.setTab('services') },
    { label: 'Projects', icon: 'pi pi-folder', command: () => this.setTab('projects') },
    { label: 'Staff', icon: 'pi pi-id-card', command: () => this.setTab('staff') },
    { label: 'Billing & Renewals', icon: 'pi pi-receipt', command: () => this.setTab('billings') },
    { label: 'Notifications & Reminders', icon: 'pi pi-bell', command: () => this.setTab('notifications') },
    { label: 'Activity Log', icon: 'pi pi-history', command: () => this.setTab('activity-log') },
  ];

  get pageTitle(): string {
    const titles: Record<typeof this.activeTab, string> = {
      dashboard: 'Dashboard',
      clients: 'Clients',
      services: 'Services',
      projects: 'Projects',
      staff: 'Staff',
      billings: 'Billing & Renewals',
      notifications: 'Notifications & Reminders',
      'activity-log': 'Activity Log',
    };
    return titles[this.activeTab];
  }

  ngOnInit(): void {
    const hash = window.location.hash.replace('#', '') as typeof this.activeTab;
    const validTabs = ['dashboard', 'clients', 'services', 'projects', 'staff', 'billings', 'notifications', 'activity-log'];
    if (validTabs.includes(hash)) {
      this.activeTab = hash;
    }
    this.updateSidebarActive();
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.api.getNotifications(8).subscribe({
      next: (res) => {
        this.unreadCount = res?.unread_count || 0;
        this.recentNotifications = res?.notifications || [];
        this.cdr.markForCheck();
      },
    });
  }

  markNotifRead(id: number): void {
    this.api.markNotificationRead(id).subscribe({
      next: () => this.loadNotifications(),
    });
  }

  setTab(tab: typeof this.activeTab): void {
    this.activeTab = tab;
    this.mobileDrawerOpen = false;
    window.location.hash = tab;
    this.updateSidebarActive();
  }

  onGlobalSearchEnter(): void {
    if (this.searchQuery.trim() && this.activeTab !== 'clients') {
      this.setTab('clients');
    }
  }

  updateSidebarActive(): void {
    const map: Record<string, typeof this.activeTab> = {
      Dashboard: 'dashboard',
      Clients: 'clients',
      Services: 'services',
      Projects: 'projects',
      Staff: 'staff',
      'Billing & Renewals': 'billings',
      'Notifications & Reminders': 'notifications',
      'Activity Log': 'activity-log',
    };
    this.sidebarItems = this.sidebarItems.map((item) => ({
      ...item,
      styleClass: map[item.label || ''] === this.activeTab ? 'active-nav' : '',
    }));
  }
}
