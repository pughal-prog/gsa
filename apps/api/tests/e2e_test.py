"""End-to-end API test for Global Sports Academy (website and both apps use this API).
Run against `wrangler dev` with the demo seed (password Demo@1234 for every demo account):
    python3 tests/e2e_test.py http://127.0.0.1:8787 [path/to/local/d1.sqlite] [fixtures_dir]
The sqlite path lets the test plant a known sign-up code (real emails are not sent locally).
When fixtures_dir is given, real API answers are saved there for the app screenshot tests.
Uses only the Python standard library."""
import base64, datetime as dt, glob, hashlib, hmac, json, os, secrets, sqlite3, sys, time, urllib.error, urllib.request

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8787'
DB = sys.argv[2] if len(sys.argv) > 2 else None
FIX = sys.argv[3] if len(sys.argv) > 3 else None
JWT_SECRET = os.environ.get('JWT_SECRET', 'local-test-secret-0123456789abcdef0123456789')
results = []  # (section, name, ok, detail)
section = 'General'


def call(method, path, body=None, headers=None, origin=None):
    h = {'Content-Type': 'application/json', **(headers or {})}
    if origin: h['Origin'] = origin
    req = urllib.request.Request(BASE + path, method=method, data=None if body is None else json.dumps(body).encode(), headers=h)
    try:
        with urllib.request.urlopen(req) as r:
            raw = r.read(); hd = dict(r.headers)
            try: return r.status, json.loads(raw or b'{}'), hd
            except Exception: return r.status, {'_bytes': len(raw), '_type': r.headers.get('content-type')}, hd
    except urllib.error.HTTPError as e:
        raw = e.read(); hd = dict(e.headers)
        try: return e.code, json.loads(raw or b'{}'), hd
        except Exception: return e.code, {'_text': raw[:200].decode(errors='replace')}, hd


def check(name, cond, detail=''):
    results.append((section, name, bool(cond), '' if cond else str(detail)[:300]))
    print(('PASS ' if cond else 'FAIL ') + f'[{section}] {name}' + ('' if cond else f'  -> {str(detail)[:300]}'))


def login(u, p='Demo@1234'):
    s, r, _ = call('POST', '/auth/login', {'username': u, 'password': p})
    return ({'Authorization': 'Bearer ' + r['token']} if s == 200 else None), s, r


def save(name, data):
    if FIX:
        os.makedirs(FIX, exist_ok=True)
        with open(os.path.join(FIX, name + '.json'), 'w') as f: json.dump(data, f, indent=1)


def pbkdf2(pw):
    salt = secrets.token_bytes(16)
    return 'pbkdf2$100000$' + base64.b64encode(salt).decode() + '$' + base64.b64encode(hashlib.pbkdf2_hmac('sha256', pw.encode(), salt, 100000, 32)).decode()


def plant_code(email, code, expires_in=600, attempts=0, name='Test Parent Child'):
    """Puts a sign-up code row into the local database, exactly as /auth/signup/start stores it."""
    con = sqlite3.connect(DB)
    h = hmac.new(JWT_SECRET.encode(), f'signup-otp:{email}:{code}'.encode(), hashlib.sha256).hexdigest()
    payload = json.dumps({'role': 'student', 'name': name, 'email': email, 'phone': '9000000001', 'dob': '2014-05-05',
                          'parent_name': 'Test Parent', 'note': None, 'password_hash': pbkdf2('NewKid@2026')})
    t = int(time.time())
    con.execute('INSERT OR REPLACE INTO signup_otps (email, code_hash, payload, expires_at, attempts, sends, first_sent, last_sent) VALUES (?,?,?,?,?,1,?,?)',
                (email, h, payload, t + expires_in, attempts, t, t))
    con.commit(); con.close()


# ------------------------------------------------------------------ public website
section = 'Public website API'
s, r, _ = call('GET', '/'); check('health check answers', s == 200 and r.get('status') == 'ok', r)
s, r, _ = call('GET', '/public/sports'); check('sports list', s == 200 and len(r.get('sports', [])) >= 5, r); save('public_sports', r)
s, r, _ = call('GET', '/public/gallery'); check('gallery list', s == 200 and 'photos' in r, r); save('public_gallery', r)
s, r, _ = call('GET', '/public/reviews'); check('approved reviews list', s == 200 and 'reviews' in r, r)
s, r, _ = call('POST', '/public/enquiry', {'name': 'Ravi', 'phone': '9876543210', 'sport_id': 1, 'child_age': '10'}); check('trial enquiry accepted', s == 201, r)
s, r, _ = call('POST', '/public/enquiry', {'name': 'R', 'phone': '12'}); check('bad enquiry rejected', s == 400, r)
s, r, _ = call('POST', '/public/enquiry', {'name': 'Bot', 'phone': '9876543210', 'website': 'spam'}); check('honeypot enquiry silently ignored', s == 201, r)
s, r, _ = call('GET', '/public/app/android'); check('APK route answers (404 locally, no R2 file)', s in (200, 404), r)
s, r, _ = call('GET', '/public/app/face'); check('Face APK route answers (404 locally, no R2 file)', s in (200, 404), r)
s, r, _ = call('GET', '/public/app/unknown'); check('unknown app name refused', s == 404, r)

section = 'CORS (which websites may call the API)'
for o in ['https://globalsportsacademy.in', 'https://www.globalsportsacademy.in', 'https://gsa-web.pages.dev']:
    s, r, h = call('GET', '/public/sports', origin=o)
    check(f'{o} allowed', h.get('Access-Control-Allow-Origin') == o, h.get('Access-Control-Allow-Origin'))
s, r, h = call('GET', '/public/sports', origin='https://evil.example.com')
check('unknown website not allowed', h.get('Access-Control-Allow-Origin') in (None, ''), h.get('Access-Control-Allow-Origin'))

# ------------------------------------------------------------------ sign in
section = 'Sign in'
A, s, r = login('owner'); check('owner signs in', A is not None, r)
S, s, r = login('staff1'); check('coach (staff1) signs in', S is not None, r)
U, s, r = login('GSA-S-0001'); check('student signs in with academy ID', U is not None, r)
_, s, r = login('owner', 'wrong-password'); check('wrong password refused', s == 401, r)
_, s, r = login('nobody@example.com', 'whatever123'); check('unknown user refused with same message', s == 401 and r.get('error') == 'Invalid username or password', r)
s, r, _ = call('POST', '/auth/login', {}); check('empty sign-in refused', s == 400, r)
s, r, _ = call('POST', '/auth/google', {'idToken': 'not-a-real-token'}); check('fake Google token refused', s == 401, r)
s, r, _ = call('GET', '/auth/me', headers=A); check('owner profile', s == 200 and r['user']['role'] == 'owner', r); save('owner_me', r)
s, r, _ = call('GET', '/auth/me', headers=U); check('student profile', s == 200 and r['user']['role'] == 'student', r); save('student_me', r)
s, r, _ = call('GET', '/auth/me', headers=S); save('staff_me', r)
s, r, _ = call('GET', '/auth/me', headers={'Authorization': 'Bearer forged.token.here'}); check('forged token refused', s == 401, r)

# ------------------------------------------------------------------ sign-up with email code
section = 'Sign-up with email code (OTP)'
s, r, _ = call('POST', '/auth/signup', {'role': 'student', 'name': 'Old App', 'email': 'old@example.com', 'phone': '9000000000', 'password': 'Password1'})
check('old one-step sign-up blocked (asks to update)', s == 400 and r.get('code') == 'update_required', r)
s, r, _ = call('POST', '/auth/signup/start', {'role': 'student', 'name': 'A', 'email': 'x@example.com', 'phone': '9000000000', 'password': 'Password1'})
check('short name rejected', s == 400 and 'name' in r.get('error', ''), r)
s, r, _ = call('POST', '/auth/signup/start', {'role': 'student', 'name': 'Kid', 'email': 'not-an-email', 'phone': '9000000000', 'password': 'Password1'})
check('bad email rejected', s == 400 and 'email' in r.get('error', ''), r)
s, r, _ = call('POST', '/auth/signup/start', {'role': 'student', 'name': 'Kid', 'email': 'k@example.com', 'phone': '123', 'password': 'Password1'})
check('bad phone rejected', s == 400 and 'phone' in r.get('error', ''), r)
s, r, _ = call('POST', '/auth/signup/start', {'role': 'student', 'name': 'Kid', 'email': 'k@example.com', 'phone': '9000000000', 'password': 'short'})
check('short password rejected', s == 400 and '8' in r.get('error', ''), r)
s, r, _ = call('POST', '/auth/signup/start', {'role': 'student', 'name': 'Kid', 'email': 'owner@example.com', 'phone': '9000000000', 'password': 'Password1'})
check('email already registered rejected', s == 400 and 'already exists' in r.get('error', ''), r)
s, r, _ = call('POST', '/auth/signup/start', {'role': 'student', 'name': 'Kid', 'email': 'kid@example.com', 'phone': '9000000000', 'password': 'Password1', 'website': 'bot'})
check('honeypot sign-up silently ignored', s == 200, r)
s, r, _ = call('POST', '/auth/signup/start', {'role': 'student', 'name': 'Kid One', 'email': 'kid@example.com', 'phone': '9000000000', 'password': 'Password1'})
check('code email failure is reported, not hidden (no Resend key locally)', s == 503 and 'could not send' in r.get('error', ''), r)
s, r, _ = call('POST', '/auth/signup/verify', {'email': 'kid@example.com', 'code': '123456'})
check('no code is stored when the email could not be sent', s == 400 and r.get('code') == 'expired', r)
s, r, _ = call('POST', '/auth/signup/verify', {'email': 'kid@example.com', 'code': '12'}); check('short code rejected', s == 400, r)

if DB:
    em = 'newkid@example.com'
    plant_code(em, '482913')
    s, r, _ = call('POST', '/auth/signup/verify', {'email': em, 'code': '000000'}); check('wrong code refused with tries left', s == 400 and '4 tries left' in r.get('error', ''), r)
    s, r, _ = call('POST', '/auth/signup/verify', {'email': em, 'code': '482913'}); check('right code creates the pending account', s == 201 and r.get('pending'), r)
    s, r, _ = call('POST', '/auth/signup/verify', {'email': em, 'code': '482913'}); check('same code cannot be used twice', s == 400, r)
    _, s, r = login(em, 'NewKid@2026'); check('new account must wait for owner approval', s == 403 and r.get('code') == 'pending', r)
    s, r, _ = call('GET', '/api/signups', headers=A); save('owner_signups', r)
    row = next((x for x in r.get('signups', []) if x.get('email') == em), None)
    check('owner sees the new sign-up in Approvals', row is not None, r)
    s, r, _ = call('GET', '/api/signups', headers=S); check('coach cannot see Approvals', s in (401, 403), r)
    if row:
        s, r, _ = call('POST', f"/api/signups/{row['user_id']}/approve", headers=S); check('coach cannot approve', s in (401, 403), r)
        s, r, _ = call('POST', f"/api/signups/{row['user_id']}/approve", headers=A); check('owner approves', s == 200, r)
        N, s, r = login(em, 'NewKid@2026'); check('approved parent signs in with email and password', N is not None, r)
        if N:
            s, r, _ = call('GET', '/api/me/student', headers=N); check('new student sees own passport', s == 200, r)
    em2 = 'expired@example.com'; plant_code(em2, '111111', expires_in=-5)
    s, r, _ = call('POST', '/auth/signup/verify', {'email': em2, 'code': '111111'}); check('expired code refused', s == 400 and r.get('code') == 'expired', r)
    em3 = 'locked@example.com'; plant_code(em3, '222222', attempts=5)
    s, r, _ = call('POST', '/auth/signup/verify', {'email': em3, 'code': '222222'}); check('locked after 5 wrong tries (even with right code)', s == 400 and r.get('code') == 'expired', r)
    # resend rule: a second request within 60 seconds is refused
    em4 = 'resend@example.com'; plant_code(em4, '333333')
    s, r, _ = call('POST', '/auth/signup/start', {'role': 'student', 'name': 'Resend Kid', 'email': em4, 'phone': '9000000000', 'password': 'Password1'})
    check('new code within 60 seconds refused', s == 429 and 'wait' in r.get('error', ''), r)

# ------------------------------------------------------------------ owner screens (also saved for the app screenshots)
section = 'Owner app and dashboard'
for name, path in [('owner_overview', '/api/reports/overview'), ('owner_students', '/api/students?q='), ('owner_student_1', '/api/students/1'),
                   ('owner_attendance', '/api/attendance?date=' + dt.date.today().isoformat()), ('owner_fees', '/api/fees'), ('owner_fee_plans', '/api/fee-plans'),
                   ('owner_notifications', '/api/notifications'), ('owner_enquiries', '/api/site/enquiries'), ('owner_staff', '/api/staff'),
                   ('owner_staff_1', '/api/staff/1'), ('owner_sports', '/api/sports'), ('owner_equipment', '/api/equipment')]:
    s, r, _ = call('GET', path, headers=A); check(f'GET {path.split("?")[0]}', s == 200, r); save(name, r)

section = 'Student and parent app'
for name, path in [('student_passport', '/api/me/student'), ('student_notifications', '/api/notifications'), ('student_sports', '/api/sports')]:
    s, r, _ = call('GET', path, headers=U); check(f'GET {path}', s == 200, r); save(name, r)
s, r, _ = call('GET', '/api/students?q=', headers=U); check('student cannot list all students', s in (401, 403), (s, r))
s, r, _ = call('GET', '/api/students/2', headers=U); check("student cannot open another student's record", s in (401, 403, 404), (s, r))
s, r, _ = call('GET', '/api/reports/overview', headers=U); check('student cannot see finance overview', s in (401, 403), (s, r))
s, r, _ = call('DELETE', '/api/students/1', headers=U); check('student cannot delete students', s in (401, 403), (s, r))

section = 'Coach (staff) app'
s, r, _ = call('GET', '/api/students?q=', headers=S); check('coach lists students', s == 200, r); save('staff_students', r)
s, r, _ = call('GET', '/api/attendance?date=' + dt.date.today().isoformat(), headers=S); check('coach opens attendance', s == 200, r)
s, r, _ = call('DELETE', '/api/students/1', headers=S); check('coach cannot delete students (owner only)', s in (401, 403), (s, r))
s, r, _ = call('GET', '/api/reports/overview', headers=S); check('coach cannot see finance overview', s in (401, 403), (s, r))

section = 'Security basics'
for m, p in [('GET', '/api/students?q='), ('GET', '/api/fees'), ('GET', '/api/reports/overview'), ('GET', '/api/signups'), ('POST', '/api/notifications/broadcast')]:
    s, r, _ = call(m, p, {} if m != 'GET' else None); check(f'anonymous blocked: {m} {p.split("?")[0]}', s == 401, (s, r))
s, r, h = call('GET', '/'); check('security headers present', 'X-Content-Type-Options' in h or 'x-content-type-options' in {k.lower() for k in h}, h)

ok = sum(1 for x in results if x[2]); bad = [x for x in results if not x[2]]
print(f'\nTOTAL {len(results)}  PASS {ok}  FAIL {len(bad)}')
if FIX:
    with open(os.path.join(FIX, '_results.json'), 'w') as f: json.dump(results, f, indent=1)
sys.exit(1 if bad else 0)
