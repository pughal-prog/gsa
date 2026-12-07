import 'package:flutter/material.dart';

/// Electric court palette (light), the same colours as globalsportsacademy.in and the main GSA app.
class C {
  static const ink = Color(0xFF0A0A0A); // near black
  static const brand = Color(0xFFC6FF00); // volt lime: entry mode and main buttons (ink text on top)
  static const cobalt = Color(0xFF2D5BFF); // cobalt blue: exit mode, accent icons and focus on white
  static const flame = cobalt; // exit mode
  static const navy = cobalt;
  static const volt = brand;
  static const page = Color(0xFFF4F4F1);
  static const cream = Colors.white; // text on dark surfaces
  static const line = Color(0xFFE3E3DF);
  static const mute = Color(0xFF6B6B6B);
  static const warn = Color(0xFFB45309);
  static const ok = Color(0xFF16A34A);
  static const bad = Color(0xFFDC2626);
}

/// Condensed headline font bundled in assets/fonts.
const display = 'BigShoulders';

TextStyle headline(double size, {Color color = C.ink, FontWeight weight = FontWeight.w800}) =>
    TextStyle(fontFamily: display, fontSize: size, fontWeight: weight, color: color, height: .95, letterSpacing: .3);

ThemeData buildTheme() => ThemeData(
      useMaterial3: true,
      fontFamily: 'Geist',
      colorScheme: ColorScheme.fromSeed(seedColor: C.cobalt, primary: C.ink, onPrimary: Colors.white, secondary: C.brand, onSecondary: C.ink, tertiary: C.cobalt, error: C.bad, surface: Colors.white, outline: C.line),
      scaffoldBackgroundColor: C.page,
      appBarTheme: const AppBarTheme(backgroundColor: C.ink, foregroundColor: C.cream, surfaceTintColor: Colors.transparent,
          titleTextStyle: TextStyle(fontFamily: display, fontSize: 26, fontWeight: FontWeight.w800, color: C.cream, letterSpacing: .3)),
      filledButtonTheme: FilledButtonThemeData(style: FilledButton.styleFrom(backgroundColor: C.brand, foregroundColor: C.ink, minimumSize: const Size(0, 54),
          textStyle: const TextStyle(fontFamily: 'Geist', fontWeight: FontWeight.w700, fontSize: 15), shape: const StadiumBorder())),
      outlinedButtonTheme: OutlinedButtonThemeData(style: OutlinedButton.styleFrom(foregroundColor: C.ink, side: const BorderSide(color: C.line), shape: const StadiumBorder())),
      inputDecorationTheme: InputDecorationTheme(filled: true, fillColor: Colors.white,
          border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: C.line)),
          enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: C.line)),
          focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: C.cobalt, width: 2))),
      textButtonTheme: TextButtonThemeData(style: TextButton.styleFrom(foregroundColor: C.cobalt, textStyle: const TextStyle(fontFamily: 'Geist', fontWeight: FontWeight.w600))),
      cardTheme: CardTheme(color: Colors.white, elevation: 0, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22), side: const BorderSide(color: C.line))),
      snackBarTheme: SnackBarThemeData(behavior: SnackBarBehavior.floating, backgroundColor: C.ink, contentTextStyle: const TextStyle(fontFamily: 'Geist', color: C.cream), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14))),
      progressIndicatorTheme: const ProgressIndicatorThemeData(color: C.cobalt),
    );
