import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'api.dart';
import 'notify.dart';
import 'home.dart';
import 'login.dart';
import 'motion.dart';

// Electric court palette (light), the same colours as globalsportsacademy.in.
const ink = Color(0xFF0A0A0A); // near black: text, dark bars
const brand = ink;
const lime = Color(0xFFC6FF00); // volt lime: buttons, active tabs, highlights (always with ink text on top)
const cobalt = Color(0xFF2D5BFF); // cobalt blue: accent text, icons, links and focus on white
const royal = lime; // primary fill colour (kept as a name used across the app)
const navy = cobalt;
const volt = lime;
const flame = Color(0xFFDC2626); // alerts, absences and deletes
const leaf = Color(0xFF16A34A);
const paper = Color(0xFFF4F4F1); // page background
const soft = Color(0xFFECECEA); // quiet fills
const cream = Colors.white; // text on dark surfaces
const mute = Color(0xFF6B6B6B); // secondary text
const line = Color(0xFFE3E3DF);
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
        colorScheme: ColorScheme.fromSeed(seedColor: cobalt, primary: ink, onPrimary: Colors.white, secondary: lime, onSecondary: ink,
            tertiary: cobalt, onTertiary: Colors.white, error: flame, surface: Colors.white, onSurface: ink, onSurfaceVariant: mute, outline: line, outlineVariant: line),
        scaffoldBackgroundColor: paper,
        dividerColor: line,
        dividerTheme: const DividerThemeData(color: line, thickness: 1, space: 1),
        appBarTheme: const AppBarTheme(backgroundColor: paper, foregroundColor: ink, surfaceTintColor: Colors.transparent, elevation: 0, scrolledUnderElevation: 0, centerTitle: false,
            systemOverlayStyle: SystemUiOverlayStyle.dark, titleTextStyle: TextStyle(fontFamily: display, fontSize: 30, fontWeight: FontWeight.w900, color: ink, letterSpacing: .2)),
        cardTheme: CardTheme(color: Colors.white, elevation: 0, margin: EdgeInsets.zero, clipBehavior: Clip.antiAlias,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22), side: const BorderSide(color: line))),
        listTileTheme: const ListTileThemeData(iconColor: ink, titleTextStyle: TextStyle(fontFamily: 'Geist', fontSize: 15, fontWeight: FontWeight.w600, color: ink),
            subtitleTextStyle: TextStyle(fontFamily: 'Geist', fontSize: 13, color: mute)),
        inputDecorationTheme: InputDecorationTheme(filled: true, fillColor: Colors.white, labelStyle: const TextStyle(color: mute), floatingLabelStyle: const TextStyle(color: cobalt, fontWeight: FontWeight.w600),
            contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: line)),
            enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: line)),
            focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: cobalt, width: 2))),
        filledButtonTheme: FilledButtonThemeData(style: FilledButton.styleFrom(backgroundColor: lime, foregroundColor: ink, disabledBackgroundColor: soft, disabledForegroundColor: mute,
            minimumSize: const Size.fromHeight(54), textStyle: const TextStyle(fontFamily: 'Geist', fontWeight: FontWeight.w700, fontSize: 15), shape: const StadiumBorder(), elevation: 0)),
        elevatedButtonTheme: ElevatedButtonThemeData(style: ElevatedButton.styleFrom(backgroundColor: ink, foregroundColor: Colors.white, elevation: 0, shape: const StadiumBorder(),
            textStyle: const TextStyle(fontFamily: 'Geist', fontWeight: FontWeight.w700))),
        outlinedButtonTheme: OutlinedButtonThemeData(style: OutlinedButton.styleFrom(foregroundColor: ink, side: const BorderSide(color: line, width: 1.2), shape: const StadiumBorder(),
            textStyle: const TextStyle(fontFamily: 'Geist', fontWeight: FontWeight.w600))),
        textButtonTheme: TextButtonThemeData(style: TextButton.styleFrom(foregroundColor: cobalt, textStyle: const TextStyle(fontFamily: 'Geist', fontWeight: FontWeight.w600))),
        iconButtonTheme: IconButtonThemeData(style: IconButton.styleFrom(foregroundColor: ink)),
        floatingActionButtonTheme: const FloatingActionButtonThemeData(backgroundColor: lime, foregroundColor: ink, elevation: 2, shape: StadiumBorder()),
        chipTheme: ChipThemeData(backgroundColor: Colors.white, selectedColor: lime, checkmarkColor: ink, labelStyle: const TextStyle(fontFamily: 'Geist', color: ink, fontWeight: FontWeight.w600),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)), side: const BorderSide(color: line)),
        segmentedButtonTheme: SegmentedButtonThemeData(style: ButtonStyle(
            backgroundColor: WidgetStateProperty.resolveWith((st) => st.contains(WidgetState.selected) ? ink : Colors.white),
            foregroundColor: WidgetStateProperty.resolveWith((st) => st.contains(WidgetState.selected) ? Colors.white : ink),
            iconColor: WidgetStateProperty.resolveWith((st) => st.contains(WidgetState.selected) ? lime : ink),
            side: const WidgetStatePropertyAll(BorderSide(color: line)))),
        tabBarTheme: const TabBarTheme(labelColor: ink, unselectedLabelColor: mute, indicatorColor: ink, dividerColor: line,
            labelStyle: TextStyle(fontFamily: 'Geist', fontWeight: FontWeight.w700), unselectedLabelStyle: TextStyle(fontFamily: 'Geist', fontWeight: FontWeight.w500)),
        switchTheme: SwitchThemeData(
            thumbColor: WidgetStateProperty.resolveWith((st) => st.contains(WidgetState.selected) ? ink : Colors.white),
            trackColor: WidgetStateProperty.resolveWith((st) => st.contains(WidgetState.selected) ? lime : soft),
            trackOutlineColor: const WidgetStatePropertyAll(line)),
        checkboxTheme: CheckboxThemeData(fillColor: WidgetStateProperty.resolveWith((st) => st.contains(WidgetState.selected) ? ink : Colors.transparent), checkColor: const WidgetStatePropertyAll(lime)),
        radioTheme: RadioThemeData(fillColor: WidgetStateProperty.resolveWith((st) => st.contains(WidgetState.selected) ? ink : mute)),
        dialogTheme: DialogTheme(backgroundColor: Colors.white, surfaceTintColor: Colors.transparent, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
            titleTextStyle: const TextStyle(fontFamily: display, fontSize: 28, fontWeight: FontWeight.w900, color: ink)),
        bottomSheetTheme: const BottomSheetThemeData(backgroundColor: Colors.white, surfaceTintColor: Colors.transparent, showDragHandle: true,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(28)))),
        snackBarTheme: SnackBarThemeData(behavior: SnackBarBehavior.floating, backgroundColor: ink, actionTextColor: lime, contentTextStyle: const TextStyle(fontFamily: 'Geist', color: Colors.white),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14))),
        progressIndicatorTheme: const ProgressIndicatorThemeData(color: cobalt, linearTrackColor: soft),
        textSelectionTheme: TextSelectionThemeData(cursorColor: cobalt, selectionColor: cobalt.withOpacity(.25), selectionHandleColor: cobalt),
      ),
      home: signedIn ? Home(onSignOut: () => _set(false)) : Welcome(onSignedIn: () => _set(true)),
    );
  }
}
