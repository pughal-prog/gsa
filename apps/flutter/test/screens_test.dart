// Renders the main app screens with real API answers and saves them as pictures in test/goldens.
// The answers in test/fixtures were recorded from the demo database by apps/api/tests/e2e_test.py.
// Run:  flutter test --update-goldens test/screens_test.dart   (GitHub runs it in .github/workflows/app-screens.yml)
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:gsa_app/api.dart';
import 'package:gsa_app/home.dart';
import 'package:gsa_app/login.dart';
import 'package:gsa_app/main.dart';
import 'package:gsa_app/pages.dart';
import 'package:gsa_app/students.dart';

String fx(String n) => File('test/fixtures/$n.json').readAsStringSync();

/// Which recorded answer belongs to which request.
String? route(String who, Uri u) {
  final p = u.path;
  if (p == '/auth/me') return '${who}_me';
  if (p == '/public/gallery') return 'public_gallery';
  if (p == '/public/sports') return 'public_sports';
  if (who == 'student') {
    return const {'/api/me/student': 'student_passport', '/api/notifications': 'student_notifications', '/api/sports': 'student_sports'}[p];
  }
  return const {
    '/api/reports/overview': 'owner_overview', '/api/students': 'owner_students', '/api/students/1': 'owner_student_1',
    '/api/attendance': 'owner_attendance', '/api/fees': 'owner_fees', '/api/fee-plans': 'owner_fee_plans',
    '/api/notifications': 'owner_notifications', '/api/site/enquiries': 'owner_enquiries', '/api/staff': 'owner_staff',
    '/api/staff/1': 'owner_staff_1', '/api/sports': 'owner_sports', '/api/equipment': 'owner_equipment', '/api/signups': 'owner_signups',
  }[p];
}

http.Response json(Object body, [int status = 200]) =>
    http.Response.bytes(utf8.encode(body is String ? body : jsonEncode(body)), status, headers: {'content-type': 'application/json; charset=utf-8'});

http.Client client(String who) => MockClient((req) async {
      if (req.url.path == '/auth/signup/start') {
        final b = jsonDecode(req.body) as Map;
        return json({'otp': true, 'email': b['email'], 'expiresIn': 600, 'resendIn': 60, 'message': 'We sent a 6-digit code to ${b['email']}.'});
      }
      final n = route(who, req.url);
      return n == null ? json({'error': 'Not in the test data: ${req.url.path}'}, 404) : json(fx(n));
    });

Future<void> font(String family, List<String> files) async {
  final l = FontLoader(family);
  for (final f in files) {
    if (File(f).existsSync()) l.addFont(Future.value(ByteData.view(File(f).readAsBytesSync().buffer)));
  }
  await l.load();
}

/// Opens [home] as signed-in [who] ('owner', 'student' or 'none'), optionally does [act], then saves a picture.
Future<void> shot(WidgetTester t, String name, Widget home, {String who = 'none', Future<void> Function(WidgetTester)? act}) async {
  t.view.physicalSize = const Size(1170, 2532); // 390 x 844 phone at 3x
  t.view.devicePixelRatio = 3;
  addTearDown(t.view.reset);
  SharedPreferences.setMockInitialValues({'asked_notif': true, if (who != 'none') 'token': 'test'});
  if (who == 'none') {
    Api.token = null;
    Api.me = null;
  } else {
    Api.token = 'test';
    Api.me = Map<String, dynamic>.from((jsonDecode(fx('${who}_me')) as Map)['user'] as Map);
  }
  Future<void> settle() async { for (var i = 0; i < 14; i++) { await t.pump(const Duration(milliseconds: 250)); } }
  await http.runWithClient(() async {
    await t.pumpWidget(MaterialApp(debugShowCheckedModeBanner: false, theme: gsaTheme(), home: home));
    await settle();
    if (act != null) { await act(t); await settle(); }
    await expectLater(find.byType(MaterialApp), matchesGoldenFile('goldens/$name.png'));
    await t.pumpWidget(const SizedBox()); // closes the screen so its timers stop
    await t.pump(const Duration(seconds: 1));
  }, () => client(who));
}

Future<void> tapIcon(WidgetTester t, IconData i) async { await t.tap(find.byIcon(i).last); }

void main() {
  setUpAll(() async {
    await font('Geist', ['assets/fonts/Geist-Regular.ttf', 'assets/fonts/Geist-Medium.ttf', 'assets/fonts/Geist-SemiBold.ttf', 'assets/fonts/Geist-Bold.ttf']);
    await font('BigShoulders', ['assets/fonts/BigShouldersDisplay-Bold.ttf', 'assets/fonts/BigShouldersDisplay-ExtraBold.ttf', 'assets/fonts/BigShouldersDisplay-Black.ttf']);
    final root = Platform.environment['FLUTTER_ROOT'];
    if (root != null) await font('MaterialIcons', ['$root/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf']);
  });

  // ---- before sign in
  testWidgets('01 welcome', (t) => shot(t, '01_welcome', Welcome(onSignedIn: () {})));
  testWidgets('02 sign in', (t) => shot(t, '02_sign_in', SignIn(onSignedIn: () {})));
  testWidgets('03 sign up', (t) => shot(t, '03_sign_up', const SignUp()));
  testWidgets('04 sign up email code', (t) => shot(t, '04_sign_up_code', const SignUp(), act: (t) async {
        Future<void> type(String label, String v) async => t.enterText(find.widgetWithText(TextField, label), v);
        await type('Full name', 'Kavin Kumar');
        await type('Email', 'parent@example.com');
        await type('Phone', '9876543210');
        await type('Parent / guardian name', 'Kumar R');
        await type('Password (8+ characters)', 'Sample@2026');
        final send = find.text('Send verification code');
        await t.ensureVisible(send);
        await t.pump();
        await t.tap(send);
      }));

  // ---- owner
  testWidgets('05 owner overview', (t) => shot(t, '05_owner_overview', Home(onSignOut: () {}), who: 'owner'));
  testWidgets('06 owner students', (t) => shot(t, '06_owner_students', Home(onSignOut: () {}), who: 'owner', act: (t) => tapIcon(t, Icons.groups_outlined)));
  testWidgets('07 owner attendance', (t) => shot(t, '07_owner_attendance', Home(onSignOut: () {}), who: 'owner', act: (t) => tapIcon(t, Icons.event_available_outlined)));
  testWidgets('08 owner more', (t) => shot(t, '08_owner_more', Home(onSignOut: () {}), who: 'owner', act: (t) => tapIcon(t, Icons.apps)));
  testWidgets('09 student record', (t) {
    final name = ((jsonDecode(fx('owner_student_1')) as Map)['student'] as Map?)?['name']?.toString() ?? 'Student';
    return shot(t, '09_student_record', StudentScreen(id: 1, name: name), who: 'owner');
  });
  testWidgets('10 approvals', (t) => shot(t, '10_approvals', const ApprovalsPage(), who: 'owner'));
  testWidgets('11 notifications', (t) => shot(t, '11_notifications', const NotificationsPage(), who: 'owner'));

  // ---- student / parent
  testWidgets('12 student passport', (t) => shot(t, '12_student_passport', Home(onSignOut: () {}), who: 'student'));
  testWidgets('13 student fees', (t) => shot(t, '13_student_fees', Home(onSignOut: () {}), who: 'student', act: (t) => tapIcon(t, Icons.receipt_long_outlined)));
  testWidgets('14 student account', (t) => shot(t, '14_student_account', Home(onSignOut: () {}), who: 'student', act: (t) => tapIcon(t, Icons.person_outline)));
}
