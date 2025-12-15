import 'package:flutter/material.dart'
import 'package:flutter_riverpod/flutter_riverpod.dart'
import 'package:dio/dio.dart'
import '../../../core/api_client.dart'
import '../../../core/config.dart'
import '../../../core/socket.dart'
import 'dart:math' as math
import 'dart:async'

final onlineProvider = StateProvider<bool>((ref) => false)

class DriverScreen extends ConsumerStatefulWidget {
  const DriverScreen({super.key})
  @override
  ConsumerState<DriverScreen> createState() => _DriverScreenState()
}

class _DriverScreenState extends ConsumerState<DriverScreen> {
  final driverIdCtrl = TextEditingController(text: '1')
  final latCtrl = TextEditingController(text: '12.9716')
  final lngCtrl = TextEditingController(text: '77.5946')
  final cityCtrl = TextEditingController(text: 'blr')
  late final socket = createSocket(AppConfig.socketUrl)
  Map<String, dynamic>? pendingRequest
  final otpCtrl = TextEditingController()
  Timer? heartbeat
  @override
  void initState() {
    super.initState()
    socket.on('ride_request', (data) {
      setState(() => pendingRequest = Map<String, dynamic>.from(data as Map))
      final driverId = int.tryParse(driverIdCtrl.text)
      if (driverId != null) socket.emit('ride_request_ack', {'ride_id': pendingRequest!['ride_id'], 'driver_id': driverId})
    })
    socket.on('ride_accepted', (_) {})
    socket.on('ride_started', (_) {})
    socket.on('ride_completed', (_) {})
    socket.connect()
    socket.emit('join_city', cityCtrl.text)
  }
  @override
  void dispose() {
    heartbeat?.cancel()
    socket.dispose()
    super.dispose()
  }
  @override
  Widget build(BuildContext context) {
    final online = ref.watch(onlineProvider)
    return Scaffold(
      appBar: AppBar(title: const Text('Driver App')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(children: [
          TextField(controller: driverIdCtrl, decoration: const InputDecoration(labelText: 'Driver ID')),
          TextField(controller: latCtrl, decoration: const InputDecoration(labelText: 'Lat')),
          TextField(controller: lngCtrl, decoration: const InputDecoration(labelText: 'Lng')),
          TextField(controller: cityCtrl, decoration: const InputDecoration(labelText: 'City')),           
          const SizedBox(height: 12),
          SwitchListTile(value: online, title: const Text('Go Online'), onChanged: (v) async {
            ref.read(onlineProvider.notifier).state = v
            await _updateLocation(v)
            heartbeat?.cancel()
            if (v) {
              heartbeat = Timer.periodic(const Duration(seconds: 30), (_) {
                final id = int.tryParse(driverIdCtrl.text)
                if (id != null) socket.emit('driver:heartbeat', {'driver_id': id})
              })
            }
          }),
          const SizedBox(height: 12),
          ElevatedButton(onPressed: () => _updateLocation(online), child: const Text('Update Location'))
          , const SizedBox(height: 16),
          if (pendingRequest != null) _requestCard()
        ]),
      ),
    )
  }
  Widget _requestCard() {
    final rideId = pendingRequest!['ride_id'] as int
    final plat = (pendingRequest!['pickup_lat'] as num).toDouble()
    final plng = (pendingRequest!['pickup_lng'] as num).toDouble()
    final dlat = double.parse(latCtrl.text)
    final dlng = double.parse(lngCtrl.text)
    final km = _distanceKm(plat, plng, dlat, dlng)
    final estFare = 30 + 15 * km
    return Card(child: Padding(padding: const EdgeInsets.all(12), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text('Request #$rideId'),
      const SizedBox(height: 8),
      Text('Pickup distance: ${km.toStringAsFixed(2)} km'),
      Text('Est. fare: ₹${estFare.toStringAsFixed(0)}'),
      const SizedBox(height: 8),
      Row(children: [
        ElevatedButton(onPressed: _acceptRide, child: const Text('Accept')),
        const SizedBox(width: 12),
        ElevatedButton(onPressed: () => setState(() => pendingRequest = null), child: const Text('Reject'))
      ]),
      const SizedBox(height: 12),
      TextField(controller: otpCtrl, decoration: const InputDecoration(labelText: 'OTP')),
      const SizedBox(height: 8),
      Row(children: [
        ElevatedButton(onPressed: _startRide, child: const Text('Start')),
        const SizedBox(width: 12),
        ElevatedButton(onPressed: _completeRide, child: const Text('Complete'))
      ])
    ])))
  }
  double _distanceKm(double lat1, double lng1, double lat2, double lng2) {
    const r = 6371.0
    double toRad(double d) => d * math.pi / 180.0
    final dLat = toRad(lat2 - lat1)
    final dLng = toRad(lng2 - lng1)
    final a = (math.sin(dLat / 2) * math.sin(dLat / 2)) + math.cos(toRad(lat1)) * math.cos(toRad(lat2)) * (math.sin(dLng / 2) * math.sin(dLng / 2))
    final c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return r * c
  }
  Future<void> _updateLocation(bool isOnline) async {
    try {
      final driverId = int.parse(driverIdCtrl.text)
      final lat = double.parse(latCtrl.text)
      final lng = double.parse(lngCtrl.text)
      final client = ApiClient(AppConfig.apiBaseUrl)
      await client.dio.post('/driver/update-location', data: {'driver_id': driverId, 'lat': lat, 'lng': lng, 'is_online': isOnline})
      socket.emit('driver:update', {'driver_id': driverId, 'lat': lat, 'lng': lng})
    } catch (_) {}
  }
  Future<void> _acceptRide() async {
    try {
      final client = ApiClient(AppConfig.apiBaseUrl)
      final rideId = pendingRequest!['ride_id'] as int
      final driverId = int.parse(driverIdCtrl.text)
      await client.dio.post('/rides/$rideId/accept', data: {'driver_id': driverId})
    } catch (_) {}
  }
  Future<void> _startRide() async {
    try {
      final client = ApiClient(AppConfig.apiBaseUrl)
      final rideId = pendingRequest!['ride_id'] as int
      final code = otpCtrl.text
      await client.dio.post('/rides/$rideId/start', data: {'otp': code})
    } catch (_) {}
  }
  Future<void> _completeRide() async {
    try {
      final client = ApiClient(AppConfig.apiBaseUrl)
      final rideId = pendingRequest!['ride_id'] as int
      await client.dio.post('/rides/$rideId/complete')
    } catch (_) {}
  }
}
