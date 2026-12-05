import 'package:flutter/material.dart';

/// Track and clay palette, shared with the GSA website and main app.
class C {
  static const ink = Color(0xFF121212); // charcoal
  static const brand = Color(0xFFFF5B2E); // track orange, entry mode
  static const flame = Color(0xFF1E2A78); // navy, exit mode
  static const navy = flame;
  static const volt = Color(0xFFFFD84D); // medal gold
  static const page = Color(0xFFF5F1EA);
  static const cream = Color(0xFFF2EDE4);
  static const line = Color(0xFFE2D9CB);
  static const warn = Color(0xFFD98A00);
  static const ok = Color(0xFF1F9D63);
  static const bad = Color(0xFFE5484D);
}

/// Condensed headline font bundled in assets/fonts.
const display = 'BigShoulders';

TextStyle headline(double size, {Color color = C.ink, FontWeight weight = FontWeight.w800}) =>
    TextStyle(fontFamily: display, fontSize: size, fontWeight: weight, color: color, height: .95, letterSpacing: .3);

ThemeData buildTheme() => ThemeData(
      useMaterial3: true,
      fontFamily: 'Geist',
      colorScheme: ColorScheme.fromSeed(seedColor: C.brand, primary: C.brand, onPrimary: C.ink, secondary: C.navy, onSecondary: Colors.white, error: C.bad, surface: Colors.white),
      scaffoldBackgroundColor: C.page,
      appBarTheme: const AppBarTheme(backgroundColor: C.ink, foregroundColor: C.cream, surfaceTintColor: Colors.transparent,
          titleTextStyle: TextStyle(fontFamily: display, fontSize: 26, fontWeight: FontWeight.w800, color: C.cream, letterSpacing: .3)),
      filledButtonTheme: FilledButtonThemeData(style: FilledButton.styleFrom(backgroundColor: C.brand, foregroundColor: C.ink, minimumSize: const Size(0, 54),
          textStyle: const TextStyle(fontFamily: 'Geist', fontWeight: FontWeight.w700, fontSize: 15), shape: const StadiumBorder())),
      outlinedButtonTheme: OutlinedButtonThemeData(style: OutlinedButton.styleFrom(foregroundColor: C.ink, side: const BorderSide(color: C.line), shape: const StadiumBorder())),
      inputDecorationTheme: InputDecorationTheme(filled: true, fillColor: Colors.white,
          border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: C.line)),
          enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: C.line)),
          focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: C.brand, width: 2))),
      snackBarTheme: SnackBarThemeData(behavior: SnackBarBehavior.floating, backgroundColor: C.ink, contentTextStyle: const TextStyle(fontFamily: 'Geist', color: C.cream), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14))),
      progressIndicatorTheme: const ProgressIndicatorThemeData(color: C.brand),
    );
