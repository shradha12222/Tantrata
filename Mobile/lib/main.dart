import 'package:flutter/material.dart';
import 'services/api_service.dart';

void main() {
  runApp(const TantrataApp());
}

class TantrataApp extends StatelessWidget {
  const TantrataApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Tantrata Office Manager',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.indigo),
        useMaterial3: true,
      ),
      home: const HomeShell(),
    );
  }
}

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _currentIndex = 0;

  final List<Widget> _pages = const [
    DashboardPage(),
    ClientsPage(),
    ServicesPage(),
    BillingsPage(),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: _pages[_currentIndex],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentIndex,
        onDestinationSelected: (index) => setState(() => _currentIndex = index),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.dashboard_outlined), selectedIcon: Icon(Icons.dashboard), label: 'Dashboard'),
          NavigationDestination(icon: Icon(Icons.people_outline), selectedIcon: Icon(Icons.people), label: 'Clients'),
          NavigationDestination(icon: Icon(Icons.design_services_outlined), selectedIcon: Icon(Icons.design_services), label: 'Services'),
          NavigationDestination(icon: Icon(Icons.receipt_long_outlined), selectedIcon: Icon(Icons.receipt_long), label: 'Billing'),
        ],
      ),
    );
  }
}

class DashboardPage extends StatefulWidget {
  const DashboardPage({super.key});

  @override
  State<DashboardPage> createState() => _DashboardPageState();
}

class _DashboardPageState extends State<DashboardPage> {
  late Future<Map<String, dynamic>> _future;

  @override
  void initState() {
    super.initState();
    _future = ApiService.getDashboard();
  }

  void _refresh() {
    setState(() {
      _future = ApiService.getDashboard();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Dashboard'),
        actions: [IconButton(onPressed: _refresh, icon: const Icon(Icons.refresh))],
      ),
      body: FutureBuilder<Map<String, dynamic>>(
        future: _future,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            return Center(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.cloud_off, size: 48, color: Colors.grey),
                    const SizedBox(height: 12),
                    Text('Could not connect to Laravel API.\n${snapshot.error}', textAlign: TextAlign.center),
                    const SizedBox(height: 12),
                    FilledButton(onPressed: _refresh, child: const Text('Retry')),
                  ],
                ),
              ),
            );
          }

          final data = snapshot.data!;
          final renewals = (data['upcoming_renewals'] as List<dynamic>?) ?? [];
          final billings = (data['upcoming_billings'] as List<dynamic>?) ?? [];

          return RefreshIndicator(
            onRefresh: () async => _refresh(),
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Row(
                  children: [
                    Expanded(
                      child: _StatCard(
                        title: 'Pending Amount',
                        value: '₹${data['pending_amount'] ?? 0}',
                        color: Colors.orange,
                        icon: Icons.pending_actions,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: _StatCard(
                        title: 'Renewals (30d)',
                        value: '${data['upcoming_renewals_count'] ?? 0}',
                        color: Colors.indigo,
                        icon: Icons.event_repeat,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: _StatCard(
                        title: 'Clients',
                        value: '${data['total_clients'] ?? 0}',
                        color: Colors.teal,
                        icon: Icons.people,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: _StatCard(
                        title: 'Overdue Bills',
                        value: '${data['overdue_count'] ?? 0}',
                        color: Colors.red,
                        icon: Icons.warning_amber,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 24),
                Text('Upcoming Domain / Hosting Renewals', style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 8),
                if (renewals.isEmpty)
                  const Card(child: Padding(padding: EdgeInsets.all(16), child: Text('No renewals in the next 30 days.')))
                else
                  ...renewals.map((item) => Card(
                        child: ListTile(
                          leading: const Icon(Icons.language, color: Colors.indigo),
                          title: Text(item['domain_or_project'] ?? item['service']?['name'] ?? 'Renewal'),
                          subtitle: Text('${item['client']?['name'] ?? ''} • Renews: ${item['renewal_date'] ?? '-'}'),
                          trailing: Text('₹${item['amount']}', style: const TextStyle(fontWeight: FontWeight.bold)),
                        ),
                      )),
                const SizedBox(height: 24),
                Text('Pending / Overdue Payments', style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 8),
                if (billings.isEmpty)
                  const Card(child: Padding(padding: EdgeInsets.all(16), child: Text('All payments are up to date!')))
                else
                  ...billings.map((item) => Card(
                        child: ListTile(
                          leading: Icon(
                            Icons.receipt,
                            color: item['status'] == 'overdue' ? Colors.red : Colors.orange,
                          ),
                          title: Text('${item['client']?['name'] ?? ''} — ${item['service']?['name'] ?? ''}'),
                          subtitle: Text('Billing Date: ${item['billing_date'] ?? '-'} • ${item['status'].toString().toUpperCase()}'),
                          trailing: Text('₹${item['amount']}', style: const TextStyle(fontWeight: FontWeight.bold)),
                        ),
                      )),
              ],
            ),
          );
        },
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  final String title;
  final String value;
  final Color color;
  final IconData icon;

  const _StatCard({required this.title, required this.value, required this.color, required this.icon});

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, color: color),
            const SizedBox(height: 8),
            Text(value, style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.bold)),
            Text(title, style: Theme.of(context).textTheme.bodySmall),
          ],
        ),
      ),
    );
  }
}

class ClientsPage extends StatefulWidget {
  const ClientsPage({super.key});

  @override
  State<ClientsPage> createState() => _ClientsPageState();
}

class _ClientsPageState extends State<ClientsPage> {
  late Future<List<dynamic>> _future;

  @override
  void initState() {
    super.initState();
    _future = ApiService.getClients();
  }

  void _refresh() => setState(() => _future = ApiService.getClients());

  Future<void> _showAddClientDialog() async {
    final nameCtrl = TextEditingController();
    final companyCtrl = TextEditingController();
    final phoneCtrl = TextEditingController();
    final emailCtrl = TextEditingController();

    final saved = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Add Client'),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(controller: nameCtrl, decoration: const InputDecoration(labelText: 'Client Name *')),
              TextField(controller: companyCtrl, decoration: const InputDecoration(labelText: 'Company Name')),
              TextField(controller: phoneCtrl, decoration: const InputDecoration(labelText: 'Phone')),
              TextField(controller: emailCtrl, decoration: const InputDecoration(labelText: 'Email')),
            ],
          ),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
          FilledButton(
            onPressed: () async {
              if (nameCtrl.text.trim().isEmpty) return;
              await ApiService.createClient({
                'name': nameCtrl.text.trim(),
                'company_name': companyCtrl.text.trim().isEmpty ? null : companyCtrl.text.trim(),
                'phone': phoneCtrl.text.trim().isEmpty ? null : phoneCtrl.text.trim(),
                'email': emailCtrl.text.trim().isEmpty ? null : emailCtrl.text.trim(),
              });
              if (ctx.mounted) Navigator.pop(ctx, true);
            },
            child: const Text('Save'),
          ),
        ],
      ),
    );

    if (saved == true) _refresh();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Clients')),
      floatingActionButton: FloatingActionButton(onPressed: _showAddClientDialog, child: const Icon(Icons.add)),
      body: FutureBuilder<List<dynamic>>(
        future: _future,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            return Center(child: Text('Error: ${snapshot.error}'));
          }
          final clients = snapshot.data ?? [];
          if (clients.isEmpty) {
            return const Center(child: Text('No clients yet. Tap + to add one.'));
          }
          return ListView.builder(
            padding: const EdgeInsets.all(12),
            itemCount: clients.length,
            itemBuilder: (context, i) {
              final c = clients[i];
              return Card(
                child: ListTile(
                  leading: CircleAvatar(child: Text((c['name'] ?? 'C')[0].toUpperCase())),
                  title: Text(c['name'] ?? ''),
                  subtitle: Text([c['company_name'], c['phone'], c['email']].where((e) => e != null && e.toString().isNotEmpty).join(' • ')),
                ),
              );
            },
          );
        },
      ),
    );
  }
}

class ServicesPage extends StatefulWidget {
  const ServicesPage({super.key});

  @override
  State<ServicesPage> createState() => _ServicesPageState();
}

class _ServicesPageState extends State<ServicesPage> {
  late Future<List<dynamic>> _future;

  @override
  void initState() {
    super.initState();
    _future = ApiService.getServices();
  }

  void _refresh() => setState(() => _future = ApiService.getServices());

  Future<void> _showAddServiceDialog() async {
    final nameCtrl = TextEditingController();
    final priceCtrl = TextEditingController();
    String cycle = 'yearly';

    final saved = await showDialog<bool>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => AlertDialog(
          title: const Text('Add Service'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(controller: nameCtrl, decoration: const InputDecoration(labelText: 'Service Name *')),
              TextField(
                controller: priceCtrl,
                keyboardType: TextInputType.number,
                decoration: const InputDecoration(labelText: 'Default Price (₹) *'),
              ),
              const SizedBox(height: 12),
              DropdownButtonFormField<String>(
                initialValue: cycle,
                decoration: const InputDecoration(labelText: 'Billing Cycle'),
                items: const [
                  DropdownMenuItem(value: 'one_time', child: Text('One-time')),
                  DropdownMenuItem(value: 'monthly', child: Text('Monthly')),
                  DropdownMenuItem(value: 'yearly', child: Text('Yearly')),
                ],
                onChanged: (v) => setModalState(() => cycle = v ?? 'yearly'),
              ),
            ],
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
            FilledButton(
              onPressed: () async {
                if (nameCtrl.text.trim().isEmpty) return;
                await ApiService.createService({
                  'name': nameCtrl.text.trim(),
                  'default_price': double.tryParse(priceCtrl.text.trim()) ?? 0,
                  'billing_cycle': cycle,
                });
                if (ctx.mounted) Navigator.pop(ctx, true);
              },
              child: const Text('Save'),
            ),
          ],
        ),
      ),
    );

    if (saved == true) _refresh();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Services Provided')),
      floatingActionButton: FloatingActionButton(onPressed: _showAddServiceDialog, child: const Icon(Icons.add)),
      body: FutureBuilder<List<dynamic>>(
        future: _future,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            return Center(child: Text('Error: ${snapshot.error}'));
          }
          final services = snapshot.data ?? [];
          if (services.isEmpty) {
            return const Center(child: Text('No services yet. Tap + to add one.'));
          }
          return ListView.builder(
            padding: const EdgeInsets.all(12),
            itemCount: services.length,
            itemBuilder: (context, i) {
              final s = services[i];
              return Card(
                child: ListTile(
                  leading: const Icon(Icons.miscellaneous_services),
                  title: Text(s['name'] ?? ''),
                  subtitle: Text('Cycle: ${s['billing_cycle']}'),
                  trailing: Text('₹${s['default_price']}', style: const TextStyle(fontWeight: FontWeight.bold)),
                ),
              );
            },
          );
        },
      ),
    );
  }
}

class BillingsPage extends StatefulWidget {
  const BillingsPage({super.key});

  @override
  State<BillingsPage> createState() => _BillingsPageState();
}

class _BillingsPageState extends State<BillingsPage> {
  String _statusFilter = 'all';
  late Future<List<dynamic>> _future;

  @override
  void initState() {
    super.initState();
    _future = ApiService.getBillings(status: _statusFilter);
  }

  void _refresh() {
    setState(() {
      _future = ApiService.getBillings(status: _statusFilter);
    });
  }

  Future<void> _showAddBillingDialog() async {
    final clients = await ApiService.getClients();
    final services = await ApiService.getServices();
    if (!mounted) return;

    if (clients.isEmpty || services.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please add at least one Client and one Service first.')),
      );
      return;
    }

    int selectedClientId = clients.first['id'] as int;
    int selectedServiceId = services.first['id'] as int;
    final domainCtrl = TextEditingController();
    final amountCtrl = TextEditingController(text: '${services.first['default_price']}');
    DateTime billingDate = DateTime.now();
    DateTime? renewalDate = DateTime.now().add(const Duration(days: 365));

    String fmt(DateTime d) => '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

    final saved = await showDialog<bool>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => AlertDialog(
          title: const Text('Add Billing / Renewal'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                DropdownButtonFormField<int>(
                  initialValue: selectedClientId,
                  decoration: const InputDecoration(labelText: 'Client'),
                  items: clients
                      .map((c) => DropdownMenuItem<int>(value: c['id'] as int, child: Text(c['name'] ?? '')))
                      .toList(),
                  onChanged: (v) => setModalState(() => selectedClientId = v!),
                ),
                const SizedBox(height: 8),
                DropdownButtonFormField<int>(
                  initialValue: selectedServiceId,
                  decoration: const InputDecoration(labelText: 'Service'),
                  items: services
                      .map((s) => DropdownMenuItem<int>(value: s['id'] as int, child: Text(s['name'] ?? '')))
                      .toList(),
                  onChanged: (v) {
                    setModalState(() {
                      selectedServiceId = v!;
                      final svc = services.firstWhere((s) => s['id'] == v);
                      amountCtrl.text = '${svc['default_price']}';
                    });
                  },
                ),
                TextField(controller: domainCtrl, decoration: const InputDecoration(labelText: 'Domain / Hosting / Project')),
                TextField(
                  controller: amountCtrl,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(labelText: 'Amount (₹)'),
                ),
                const SizedBox(height: 12),
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  title: Text('Billing Date: ${fmt(billingDate)}'),
                  trailing: const Icon(Icons.calendar_today),
                  onTap: () async {
                    final picked = await showDatePicker(
                      context: ctx,
                      initialDate: billingDate,
                      firstDate: DateTime(2020),
                      lastDate: DateTime(2035),
                    );
                    if (picked != null) setModalState(() => billingDate = picked);
                  },
                ),
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  title: Text('Renewal Date: ${renewalDate == null ? 'None' : fmt(renewalDate!)}'),
                  trailing: const Icon(Icons.event_repeat),
                  onTap: () async {
                    final picked = await showDatePicker(
                      context: ctx,
                      initialDate: renewalDate ?? DateTime.now().add(const Duration(days: 365)),
                      firstDate: DateTime(2020),
                      lastDate: DateTime(2035),
                    );
                    if (picked != null) setModalState(() => renewalDate = picked);
                  },
                ),
              ],
            ),
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
            FilledButton(
              onPressed: () async {
                await ApiService.createBilling({
                  'client_id': selectedClientId,
                  'service_id': selectedServiceId,
                  'domain_or_project': domainCtrl.text.trim().isEmpty ? null : domainCtrl.text.trim(),
                  'amount': double.tryParse(amountCtrl.text.trim()) ?? 0,
                  'billing_date': fmt(billingDate),
                  'renewal_date': renewalDate == null ? null : fmt(renewalDate!),
                  'status': 'pending',
                });
                if (ctx.mounted) Navigator.pop(ctx, true);
              },
              child: const Text('Save'),
            ),
          ],
        ),
      ),
    );

    if (saved == true) _refresh();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Billing & Renewals')),
      floatingActionButton: FloatingActionButton(onPressed: _showAddBillingDialog, child: const Icon(Icons.add)),
      body: Column(
        children: [
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            child: Row(
              children: ['all', 'pending', 'overdue', 'paid'].map((status) {
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: Text(status.toUpperCase()),
                    selected: _statusFilter == status,
                    onSelected: (_) {
                      _statusFilter = status;
                      _refresh();
                    },
                  ),
                );
              }).toList(),
            ),
          ),
          Expanded(
            child: FutureBuilder<List<dynamic>>(
              future: _future,
              builder: (context, snapshot) {
                if (snapshot.connectionState == ConnectionState.waiting) {
                  return const Center(child: CircularProgressIndicator());
                }
                if (snapshot.hasError) {
                  return Center(child: Text('Error: ${snapshot.error}'));
                }
                final billings = snapshot.data ?? [];
                if (billings.isEmpty) {
                  return const Center(child: Text('No billing records found.'));
                }
                return ListView.builder(
                  padding: const EdgeInsets.all(12),
                  itemCount: billings.length,
                  itemBuilder: (context, i) {
                    final b = billings[i];
                    final isPaid = b['status'] == 'paid';
                    return Card(
                      child: ListTile(
                        title: Text('${b['client']?['name'] ?? ''} — ${b['service']?['name'] ?? ''}'),
                        subtitle: Text(
                          '${b['domain_or_project'] != null ? '${b['domain_or_project']} • ' : ''}'
                          'Bill: ${b['billing_date']} • Renew: ${b['renewal_date'] ?? '-'}',
                        ),
                        trailing: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          crossAxisAlignment: CrossAxisAlignment.end,
                          children: [
                            Text('₹${b['amount']}', style: const TextStyle(fontWeight: FontWeight.bold)),
                            if (!isPaid)
                              GestureDetector(
                                onTap: () async {
                                  await ApiService.markBillingPaid(b['id'] as int);
                                  _refresh();
                                },
                                child: const Text('Mark Paid', style: TextStyle(color: Colors.indigo, fontSize: 12)),
                              )
                            else
                              const Text('PAID', style: TextStyle(color: Colors.green, fontSize: 12)),
                          ],
                        ),
                      ),
                    );
                  },
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
