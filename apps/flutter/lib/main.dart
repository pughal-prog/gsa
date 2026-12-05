import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'api.dart';
import 'notify.dart';
import 'home.dart';
import 'login.dart';
import 'motion.dart';

// Track and clay palette, shared with the website.
const ink = Color(0xFF121212); // charcoal
const brand = ink;
const royal = Color(0xFFFF5B2E); // track orange, the primary colour
const navy = Color(0xFF1E2A78);
const volt = Color(0xFFFFD84D); // medal gold highlight
const flame = Color(0xFFE5484D); // alerts, absences and deletes
const leaf = Color(0xFF1F9D63);
const paper = Color(0xFFF5F1EA);
const cream = Color(0xFFF2EDE4);
const line = Color(0xFFE2D9CB);
const display = 'BigShoulders'; // condensed headline font, bundled in assets/fonts

/// Big condensed headline text, as on the website.
TextStyle headline(double size, {Color color = ink, FontWeight weight = FontWeight.w800}) =>
    TextStyle(fontFamily: display, fontSize: size, fontWeight: weight, color: color, height: .92, letterSpacing: .3);

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Api.load();
  await Notify.init();
  await Notify.initBackground();
  final ok = await Api.restore();
  runApp(GsaApp(signedIn: ok));
}

class GsaApp extends StatefulWidget {
  final bool signedIn;
  const GsaApp({super.key, required this.signedIn});
  @override
  State<GsaApp> createState() => _GsaAppState();
}

class _GsaAppState extends State<GsaApp> {
  late bool signedIn = widget.signedIn;
  void _set(bool v) { setState(() => signedIn = v); if (v) { Notify.start(); } else { Notify.stop(); } }

  @override
  void initState() { super.initState(); if (signedIn) Notify.start(); }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Global Sports Academy',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        fontFamily: 'Geist',
        pageTransitionsTheme: const PageTransitionsTheme(builders: {TargetPlatform.android: SlideFadeTransitions(), TargetPlatform.iOS: SlideFadeTransitions()}),
        colorScheme: ColorScheme.fromSeed(seedColor: royal, primary: royal, onPrimary: ink, secondary: navy, onSecondary: Colors.white, error: flame, surface: Colors.white),
        scaffoldBackgroundColor: paper,
        appBarTheme: const AppBarTheme(backgroundColor: paper, foregroundColor: ink, surfaceTintColor: Colors.transparent, elevation: 0, scrolledUnderElevation: 0, centerTitle: false, systemOverlayStyle: SystemUiOverlayStyle.dark, titleTextStyle: TextStyle(fontFamily: display, fontSize: 30, fontWeight: FontWeight.w800, color: ink, letterSpacing: .3)),
        cardTheme: CardTheme(color: Colors.white, elevation: 0, margin: EdgeInsets.zero, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18), side: const BorderSide(color: line))),
        inputDecorationTheme: InputDecorationTheme(filled: true, fillColor: Colors.white,
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: line)),
            enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: line)),
            focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: royal, width: 2))),
        filledButtonTheme: FilledButtonThemeData(style: FilledButton.styleFrom(backgroundColor: royal, foregroundColor: ink, minimumSize: const Size.fromHeight(54), textStyle: const TextStyle(fontFamily: 'Geist', fontWeight: FontWeight.w700, fontSize: 15), shape: const StadiumBorder())),
        outlinedButtonTheme: OutlinedButtonThemeData(style: OutlinedButton.styleFrom(foregroundColor: ink, side: const BorderSide(color: line), shape: const StadiumBorder(), textStyle: const TextStyle(fontFamily: 'Geist', fontWeight: FontWeight.w600))),
        floatingActionButtonTheme: const FloatingActionButtonThemeData(backgroundColor: royal, foregroundColor: ink),
        chipTheme: ChipThemeData(shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)), side: const BorderSide(color: line)),
        snackBarTheme: SnackBarThemeData(behavior: SnackBarBehavior.floating, backgroundColor: ink, contentTextStyle: const TextStyle(fontFamily: 'Geist', color: cream), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14))),
        progressIndicatorTheme: const ProgressIndicatorThemeData(color: royal),
        textSelectionTheme: const TextSelectionThemeData(cursorColor: royal, selectionHandleColor: royal),
      ),
      home: signedIn ? Home(onSignOut: () => _set(false)) : Welcome(onSignedIn: () => _set(true)),
    );
  }
}
