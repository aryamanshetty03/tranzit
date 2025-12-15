import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';
import 'package:tranzit_app/core/app_theme.dart';
import 'package:dio/dio.dart';
import '../../../core/api_client.dart';
import '../../../core/config.dart';

class RideOption {
  final String type;
  final double price;
  final double eta;
  final Map<String, dynamic>? breakdown;
  const RideOption(this.type, this.price, this.eta, {this.breakdown});
}

class RideScreen extends ConsumerStatefulWidget {
  const RideScreen({super.key});
  @override
  ConsumerState<RideScreen> createState() => _RideScreenState();
}

class _RideScreenState extends ConsumerState<RideScreen> {
  final pickupCtrl = TextEditingController(text: '12.9716,77.5946');
  final dropCtrl = TextEditingController(text: '12.9352,77.6245');
  List<RideOption> options = const [];
  bool loading = false;
  int? selectedIndex;
  List<LatLng> routeCoords = const [];
  
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: AppBar(
        title: Text('Find a Ride', style: AppTheme.textTheme.titleLarge),
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: AppTheme.primaryColor),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: Stack(
        children: [
          // Background Map (always visible)
          FlutterMap(
            options: MapOptions(
              initialCenter: const LatLng(12.9716, 77.5946),
              initialZoom: 13,
            ),
            children: [
              TileLayer(
                urlTemplate: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png',
                subdomains: const ['a', 'b', 'c', 'd'],
              ),
              if (routeCoords.isNotEmpty)
                PolylineLayer(
                  polylines: [
                    Polyline(
                      points: routeCoords,
                      strokeWidth: 5,
                      color: AppTheme.primaryColor,
                    ),
                  ],
                ),
            ],
          ),

          // Main Inputs & Results Panel
          Align(
            alignment: Alignment.bottomCenter,
            child: Container(
              height: MediaQuery.of(context).size.height * 0.65,
              padding: const EdgeInsets.all(24),
              decoration: const BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.vertical(top: Radius.circular(30)),
                boxShadow: [
                  BoxShadow(color: Colors.black12, blurRadius: 20, offset: Offset(0, -5))
                ],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Inputs
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: AppTheme.backgroundColor,
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: Column(
                      children: [
                        _LocationInput(icon: Icons.my_location, controller: pickupCtrl, hint: 'Pickup Location'),
                        const Divider(height: 24),
                        _LocationInput(icon: Icons.location_on, controller: dropCtrl, hint: 'Drop Location'),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),
                  
                  // Action Button
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: loading ? null : _search,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: loading ? Colors.grey : AppTheme.primaryColor,
                      ),
                      child: Text(loading ? 'Calculating Request...' : 'Find Options'),
                    ),
                  ),
                  
                  const SizedBox(height: 20),
                  const Divider(),
                  
                  // Results List
                  Expanded(
                    child: options.isEmpty
                        ? Center(
                            child: Text(
                              'Enter locations to see prices',
                              style: AppTheme.textTheme.labelMedium,
                            ),
                          )
                        : ListView.separated(
                            itemCount: options.length,
                            separatorBuilder: (_, __) => const SizedBox(height: 12),
                            itemBuilder: (_, i) {
                              final option = options[i];
                              final isSelected = selectedIndex == i;
                              return GestureDetector(
                                onTap: () => _selectOption(i),
                                child: AnimatedContainer(
                                  duration: const Duration(milliseconds: 200),
                                  padding: const EdgeInsets.all(16),
                                  decoration: BoxDecoration(
                                    color: isSelected ? AppTheme.primaryColor.withOpacity(0.05) : Colors.white,
                                    border: Border.all(
                                      color: isSelected ? AppTheme.primaryColor : Colors.grey[200]!,
                                      width: 2,
                                    ),
                                    borderRadius: BorderRadius.circular(16),
                                  ),
                                  child: Row(
                                    children: [
                                      // Icon
                                      Container(
                                        width: 50,
                                        child: Icon(
                                          option.type == 'Bike' ? Icons.two_wheeler : Icons.directions_car,
                                          size: 30,
                                          color: AppTheme.primaryColor,
                                        ),
                                      ),
                                      const SizedBox(width: 12),
                                      // Details
                                      Expanded(
                                        child: Column(
                                          crossAxisAlignment: CrossAxisAlignment.start,
                                          children: [
                                            Text(
                                              option.type,
                                              style: AppTheme.textTheme.titleLarge?.copyWith(fontSize: 16),
                                            ),
                                            Text(
                                              '${option.eta.toStringAsFixed(0)} mins away',
                                              style: AppTheme.textTheme.labelMedium,
                                            ),
                                          ],
                                        ),
                                      ),
                                      // Price
                                      Text(
                                        '₹${option.price.toStringAsFixed(0)}',
                                        style: AppTheme.textTheme.titleLarge,
                                      ),
                                    ],
                                  ),
                                ),
                              );
                            },
                          ),
                  ),
                  
                  // Book Button Footer
                  if (selectedIndex != null)
                    Padding(
                      padding: const EdgeInsets.only(top: 16),
                      child: SizedBox(
                        width: double.infinity,
                        child: ElevatedButton(
                          onPressed: _book,
                          child: const Text('Confirm Booking'),
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Future<void> _selectOption(int index) async {
    setState(() => selectedIndex = index);
    await _loadRoute();
  }

  Future<void> _search() async {
    setState(() => loading = true);
    try {
      final p = pickupCtrl.text.split(',');
      final d = dropCtrl.text.split(',');
      final client = ApiClient(AppConfig.apiBaseUrl);
      final res = await client.dio.get('/rides/estimate', queryParameters: {
        'pickup_lat': p[0], 'pickup_lng': p[1],
        'drop_lat': d[0], 'drop_lng': d[1]
      });
      final opts = (res.data['options'] as List?) ?? [];
      setState(() {
        options = opts.map((o) => RideOption(
          o['type'], 
          (o['price'] as num).toDouble(), 
          (o['eta'] as num).toDouble(),
          breakdown: o['breakdown']
        )).toList();
      });
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Failed to fetch estimates')));
    } finally {
      setState(() => loading = false);
    }
  }

  Future<void> _loadRoute() async {
    try {
      final p = pickupCtrl.text.split(',');
      final d = dropCtrl.text.split(',');
      final client = ApiClient(AppConfig.apiBaseUrl);
      final res = await client.dio.get('/rides/route', queryParameters: {
        'pickup_lat': p[0], 'pickup_lng': p[1],
        'drop_lat': d[0], 'drop_lng': d[1]
      });
      final coords = (res.data['coordinates'] as List?)
              ?.map((c) => LatLng((c[1] as num).toDouble(), (c[0] as num).toDouble()))
              .toList() ?? [];
      setState(() => routeCoords = coords);
    } catch (_) {}
  }

  Future<void> _book() async {
    try {
      final p = pickupCtrl.text.split(',');
      final d = dropCtrl.text.split(',');
      final client = ApiClient(AppConfig.apiBaseUrl);
      await client.dio.post('/rides/book', data: {
        'passenger_id': 1,
        'pickup_lat': double.parse(p[0]),
        'pickup_lng': double.parse(p[1]),
        'drop_lat': double.parse(d[0]),
        'drop_lng': double.parse(d[1]),
        'payment_mode': 'CASH'
      });
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Ride Requested!')));
        Navigator.pop(context);
      }
    } catch (_) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Booking failed')));
    }
  }
}

class _LocationInput extends StatelessWidget {
  final IconData icon;
  final TextEditingController controller;
  final String hint;
  
  const _LocationInput({required this.icon, required this.controller, required this.hint});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Icon(icon, color: AppTheme.primaryColor, size: 20),
        const SizedBox(width: 12),
        Expanded(
          child: TextField(
            controller: controller,
            decoration: InputDecoration(
              hintText: hint,
              border: InputBorder.none,
              isDense: true,
              hintStyle: AppTheme.textTheme.labelMedium,
            ),
            style: AppTheme.textTheme.bodyMedium,
          ),
        ),
      ],
    );
  }
}
