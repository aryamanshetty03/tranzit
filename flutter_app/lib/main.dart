import 'package:flutter/material.dart'
import 'package:flutter_riverpod/flutter_riverpod.dart'
import 'package:google_fonts/google_fonts.dart'
import 'features/home/presentation/home_screen.dart'
import 'features/ride/presentation/ride_screen.dart'
import 'features/driver/presentation/driver_screen.dart'

void main() {
  runApp(const ProviderScope(child: TranzitApp()))
}

class TranzitApp extends StatelessWidget {
  const TranzitApp({super.key})
  @override
  Widget build(BuildContext context) {
    final theme = ThemeData(
      colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF0A84FF)),
      textTheme: GoogleFonts.poppinsTextTheme(),
      useMaterial3: true,
    )
    return MaterialApp(
      title: 'TRANZIT',
      theme: theme,
      routes: {
        '/': (_) => const HomeScreen(),
        '/ride': (_) => const RideScreen(),
        '/driver': (_) => const DriverScreen(),
      },
    )
  }
}
