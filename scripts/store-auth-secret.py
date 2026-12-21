"""Store owner-approved provider credentials privately; never echo their values."""
import getpass
import os
from pathlib import Path
import sys

ALLOWED = {
    'BREVO_SMTP_USER', 'BREVO_SMTP_PASSWORD', 'BREVO_SENDER_EMAIL',
    'GOOGLE_OAUTH_CLIENT_ID', 'GOOGLE_OAUTH_CLIENT_SECRET',
    'EMAIL_TEST_SIGNUP_URL', 'EMAIL_TEST_RECOVERY_URL', 'EMAIL_TEST_ADDRESS',
}
key = sys.argv[1] if len(sys.argv) == 2 else ''
if key not in ALLOWED:
    raise SystemExit('Specify an approved authentication configuration key.')
value = getpass.getpass(f'{key} (hidden): ')
if not value or '\n' in value or '\r' in value:
    raise SystemExit('A non-empty, single-line value is required.')
root = Path(__file__).resolve().parent.parent
path = root / ('.env.auth-test.local' if key.startswith('EMAIL_TEST_') else '.env.smtp.local' if key.startswith('BREVO_') else '.env.google.local')
lines = path.read_text().splitlines() if path.exists() else []
lines = [line for line in lines if not line.startswith(key + '=')]
lines.append(key + '=' + value)
fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
with os.fdopen(fd, 'w') as output:
    output.write('\n'.join(lines) + '\n')
os.chmod(path, 0o600)
print(f'{key} stored privately.')
