import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';
import 'package:tranzit_app/core/app_theme.dart';
import '../../../core/config.dart';
import '../../../core/socket.dart';

class DriverLocation {
  final int driverId;
  final double lat;
  final double lng;
  const DriverLocation(this.driverId, this.lat, this.lng);
}

final driverLocationsProvider = StateProvider<List<DriverLocation>>((ref) => const []);

class HomeScreen extends ConsumerStatefulWidget {
  const HomeScreen({super.key});
  @override
  ConsumerState<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends ConsumerState<HomeScreen> with SingleTickerProviderStateMixin {
  late final socket = createSocket(AppConfig.socketUrl);
  late final AnimationController _panelController;
  late final Animation<double> _panelAnimation;

  @override
  void initState() {
    super.initState();
    _panelController = AnimationController(
    vm: this,
      duration: const Duration(milliseconds: 600),
    );
    _panelAnimation = CurvedAnimation(
      parent: _panelController,
      curve: Curves.easeOutQuart,
    );
    _panelController.forward();

    socket.on('connect', (_) {});
    socket.on('driver_location', (data) {
      final list = List<DriverLocation>.from(ref.read(driverLocationsProvider));
      final d = DriverLocation(
        data['driver_id'] as int,
        (data['lat'] as num).toDouble(),
        (data['lng'] as num).toDouble(),
      );
      final i = list.indexWhere((x) => x.driverId == d.driverId);
      if (i >= 0) {
        list[i] = d;
      } else {
        list.add(d);
      }
      ref.read(driverLocationsProvider.notifier).state = list;
    });
    socket.connect();
  }

  @override
  void dispose() {
    socket.dispose();
    _panelController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final drivers = ref.watch(driverLocationsProvider);
    
    return Scaffold(
      extendBodyBehindAppBar: true,
      body: Stack(
        children: [
          // Map Layer
          FlutterMap(
            options: const MapOptions(
              initialCenter: LatLng(12.9716, 77.5946),
              initialZoom: 13,
            ),
            children: [
              TileLayer(
                urlTemplate: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png',
                subdomains: const ['a', 'b', 'c', 'd'],
              ),
              MarkerLayer(
                markers: drivers
                    .map((d) => Marker(
                          point: LatLng(d.lat, d.lng),
                          width: 40,
                          height: 40,
                          alignment: Alignment.center,
                          child: Container(
                            decoration: BoxDecoration(
                              color: AppTheme.primaryColor,
                              shape: BoxShape.circle,
                              boxShadow: [
                                BoxShadow(
                                  color: AppTheme.primaryColor.withOpacity(0.3),
                                  blurRadius: 10,
                                  spreadRadius: 2,
                                ),
                              ],
                            ),
                            child: const Icon(Icons.directions_car, color: Colors.white, size: 24),
                          ),
                        ))
                    .toList(),
              )
            ],
          ),

          // Top Search Bar
          Positioned(
            top: 60,
            left: 20,
            right: 20,
            child: GlassContainer(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              child: Row(
                children: [
                  const Icon(Icons.menu, color: AppTheme.primaryColor),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Where to?',
                          style: AppTheme.textTheme.titleLarge?.copyWith(fontSize: 18),
                        ),
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: AppTheme.backgroundColor,
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(Icons.search, size: 20),
                  ),
                ],
              ),
            ),
          ),

          // Bottom Draggable Panel
          Positioned(
            bottom: 0,
            left: 0,
            right: 0,
            child: SlideTransition(
              position: Tween<Offset>(
                begin: const Offset(0, 1),
                end: Offset.zero,
              ).animate(_panelAnimation),
              child: Container(
                padding: const EdgeInsets.all(24),
                decoration: const BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.vertical(top: Radius.circular(30)),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black12,
                      blurRadius: 20,
                      offset: Offset(0, -5),
                    ),
                  ],
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Suggestions',
                      style: AppTheme.textTheme.titleLarge,
                    ),
                    const SizedBox(height: 20),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        _VehicleOption(
                          label: 'Auto',
                          price: '₹45',
                          icon: 'assets/auto.png',
                          fallbackIcon: Icons.local_taxi,
                          onTap: () => Navigator.pushNamed(context, '/ride'),
                        ),
                        _VehicleOption(
                          label: 'Ride',
                          price: '₹80',
                          icon: 'assets/car.png',
                          fallbackIcon: Icons.directions_car,
                          isSelected: true,
                          onTap: () => Navigator.pushNamed(context, '/ride'),
                        ),
                        _VehicleOption(
                          label: 'Moto',
                          price: '₹25',
                          icon: 'assets/bike.png',
                          fallbackIcon: Icons.two_wheeler,
                          onTap: () => Navigator.pushNamed(context, '/ride'),
                        ),
                        _VehicleOption(
                          label: 'Bus',
                          price: '₹15',
                          icon: 'assets/bus.png',
                          fallbackIcon: Icons.directions_bus,
                          onTap: () {},
                        ),
                      ],
                    ),
                    const SizedBox(height: 24),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        onPressed: () => Navigator.pushNamed(context, '/ride'),
                        child: const Text('Check Prices'),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _VehicleOption extends StatelessWidget {
  final String label;
  final String price;
  final String icon;
  final IconData fallbackIcon;
  final bool isSelected;
  final VoidCallback onTap;

  const _VehicleOption({
    required this.label,
    required this.price,
    required this.icon,
    required this.fallbackIcon,
    required this.onTap,
    this.isSelected = false,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Column(
        children: [
          Container(
            width: 70,
            height: 70,
            decoration: BoxDecoration(
              color: isSelected ? AppTheme.backgroundColor : Colors.white,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(
                color: isSelected ? AppTheme.primaryColor : Colors.grey[200]!,
                width: 2,
              ),
            ),
            child: Icon(
              fallbackIcon,
              size: 30,
              color: isSelected ? AppTheme.primaryColor : Colors.grey[400],
            ),
          ),
          const SizedBox(height: 8),
          Text(
            label,
            style: AppTheme.textTheme.labelMedium?.copyWith(
              color: isSelected ? AppTheme.primaryColor : Colors.grey[600],
              fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
            ),
          ),
          Text(
            price,
            style: AppTheme.textTheme.labelMedium?.copyWith(
              fontSize: 12,
              color: Colors.grey[400],
            ),
          ),
        ],
      ),
    );
  }
}

