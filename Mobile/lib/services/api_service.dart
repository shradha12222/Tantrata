import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiService {
  // 10.0.2.2 points to localhost (127.0.0.1) from the Android Emulator.
  // If testing on a physical phone, replace with your PC's local IP (e.g. 192.168.1.x).
  static const String baseUrl = 'http://10.0.2.2:8000/api';

  static Map<String, String> get _headers => {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      };

  static Future<Map<String, dynamic>> getDashboard() async {
    final res = await http.get(Uri.parse('$baseUrl/dashboard'), headers: _headers);
    if (res.statusCode == 200) {
      return jsonDecode(res.body) as Map<String, dynamic>;
    }
    throw Exception('Failed to load dashboard (${res.statusCode})');
  }

  static Future<List<dynamic>> getClients() async {
    final res = await http.get(Uri.parse('$baseUrl/clients'), headers: _headers);
    if (res.statusCode == 200) {
      return jsonDecode(res.body) as List<dynamic>;
    }
    throw Exception('Failed to load clients (${res.statusCode})');
  }

  static Future<void> createClient(Map<String, dynamic> data) async {
    final res = await http.post(
      Uri.parse('$baseUrl/clients'),
      headers: _headers,
      body: jsonEncode(data),
    );
    if (res.statusCode != 201) {
      throw Exception('Failed to create client: ${res.body}');
    }
  }

  static Future<List<dynamic>> getServices() async {
    final res = await http.get(Uri.parse('$baseUrl/services'), headers: _headers);
    if (res.statusCode == 200) {
      return jsonDecode(res.body) as List<dynamic>;
    }
    throw Exception('Failed to load services (${res.statusCode})');
  }

  static Future<void> createService(Map<String, dynamic> data) async {
    final res = await http.post(
      Uri.parse('$baseUrl/services'),
      headers: _headers,
      body: jsonEncode(data),
    );
    if (res.statusCode != 201) {
      throw Exception('Failed to create service: ${res.body}');
    }
  }

  static Future<List<dynamic>> getBillings({String? status}) async {
    final uri = status == null || status == 'all'
        ? Uri.parse('$baseUrl/billings')
        : Uri.parse('$baseUrl/billings?status=$status');
    final res = await http.get(uri, headers: _headers);
    if (res.statusCode == 200) {
      return jsonDecode(res.body) as List<dynamic>;
    }
    throw Exception('Failed to load billings (${res.statusCode})');
  }

  static Future<void> createBilling(Map<String, dynamic> data) async {
    final res = await http.post(
      Uri.parse('$baseUrl/billings'),
      headers: _headers,
      body: jsonEncode(data),
    );
    if (res.statusCode != 201) {
      throw Exception('Failed to create billing: ${res.body}');
    }
  }

  static Future<void> markBillingPaid(int id) async {
    final res = await http.patch(
      Uri.parse('$baseUrl/billings/$id/mark-paid'),
      headers: _headers,
    );
    if (res.statusCode != 200) {
      throw Exception('Failed to mark as paid: ${res.body}');
    }
  }
}
