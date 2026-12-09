// Connects the "Book a call" page to a Google Calendar, so bookings get a Google Meet link automatically.
//
// One-off setup, run from the website folder:
//   node scripts/connect-google-calendar.mjs --client-id <id> --client-secret <secret>
//
// It opens Google's sign-in page. Sign in with the Google account whose calendar should hold the calls and allow
// access. The script then saves GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_REFRESH_TOKEN to the Vercel
// project's Production environment (it never prints the refresh token). Redeploy afterwards:
//   npx vercel@latest deploy --prod --yes
//
// Add --print to print the values instead of saving them to Vercel.
import { createServer } from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { randomBytes, createHash } from 'node:crypto';

const args = process.argv.slice(2);
const arg = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const clientId = arg('--client-id') || process.env.GOOGLE_CLIENT_ID;
const clientSecret = arg('--client-secret') || process.env.GOOGLE_CLIENT_SECRET;
const printOnly = args.includes('--print');
const SCOPE = 'https://www.googleapis.com/auth/calendar.events';

if (!clientId || !clientSecret) {
  console.error('Give the OAuth client: --client-id <id> --client-secret <secret> (a "Desktop app" client from Google Cloud).');
  process.exit(1);
}

const b64url = (buf) => buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const verifier = b64url(randomBytes(48));
const challenge = b64url(createHash('sha256').update(verifier).digest());
const state = b64url(randomBytes(16));

function openBrowser(url) {
  const command = process.platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', url]]
    : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  try { spawn(command[0], command[1], { detached: true, stdio: 'ignore' }).unref(); } catch { /* the URL is printed as well */ }
}

function saveToVercel(name, value) {
  const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  spawnSync(npx, ['--yes', 'vercel@latest', 'env', 'rm', name, 'production', '--yes'], { stdio: 'ignore', shell: process.platform === 'win32' });
  const added = spawnSync(npx, ['--yes', 'vercel@latest', 'env', 'add', name, 'production'], { input: value, encoding: 'utf8', shell: process.platform === 'win32' });
  if (added.status !== 0) throw new Error(`Could not save ${name} to Vercel: ${(added.stderr || added.stdout || '').trim().slice(0, 300)}`);
  console.log(`Saved ${name} to Vercel (Production).`);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (url.pathname !== '/callback') { res.statusCode = 404; return res.end(); }
  const finish = (message, ok) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(`<!doctype html><meta charset="utf-8"><title>CIASecured</title><body style="font-family:system-ui;padding:48px;max-width:560px"><h1 style="color:${ok ? '#00737a' : '#a84235'}">${ok ? 'Google Calendar connected' : 'Not connected'}</h1><p>${message}</p><p>You can close this tab.</p></body>`);
    server.close();
  };
  try {
    if (url.searchParams.get('state') !== state) throw new Error('The sign-in response did not match this request. Run the script again.');
    if (url.searchParams.get('error')) throw new Error(`Google said: ${url.searchParams.get('error')}`);
    const redirectUri = `http://127.0.0.1:${server.address().port}/callback`;
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code: url.searchParams.get('code') || '', client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: 'authorization_code', code_verifier: verifier }).toString(),
    });
    const tokens = await tokenResponse.json();
    if (!tokenResponse.ok || !tokens.refresh_token) throw new Error(`Google did not return a refresh token (${tokens.error || tokenResponse.status}). Remove the app's access at myaccount.google.com/permissions and try again.`);
    const check = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=1', { headers: { Authorization: `Bearer ${tokens.access_token}` } });
    const calendar = await check.json();
    if (!check.ok) throw new Error(`Signed in, but the calendar could not be read (${calendar.error?.message || check.status}). Is the Google Calendar API enabled for this project?`);
    console.log(`Connected to the calendar "${calendar.summary}".`);
    if (printOnly) {
      console.log(`GOOGLE_CLIENT_ID=${clientId}\nGOOGLE_CLIENT_SECRET=${clientSecret}\nGOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`);
    } else {
      saveToVercel('GOOGLE_CLIENT_ID', clientId);
      saveToVercel('GOOGLE_CLIENT_SECRET', clientSecret);
      saveToVercel('GOOGLE_REFRESH_TOKEN', tokens.refresh_token);
      console.log('Done. Redeploy the website so it picks up the new settings: npx vercel@latest deploy --prod --yes');
    }
    finish(`Bookings will be added to the calendar <strong>${String(calendar.summary).replace(/[<>&]/g, '')}</strong> with a Google Meet link.`, true);
  } catch (error) {
    console.error(error.message);
    finish(String(error.message).replace(/[<>&]/g, ''), false);
    process.exitCode = 1;
  }
});

server.listen(0, '127.0.0.1', () => {
  const redirectUri = `http://127.0.0.1:${server.address().port}/callback`;
  const auth = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  auth.search = new URLSearchParams({
    client_id: clientId, redirect_uri: redirectUri, response_type: 'code', scope: SCOPE,
    access_type: 'offline', prompt: 'consent', state, code_challenge: challenge, code_challenge_method: 'S256',
  }).toString();
  console.log('Opening Google sign-in. If no browser opens, visit:\n' + auth.toString());
  openBrowser(auth.toString());
});
setTimeout(() => { console.error('Timed out waiting for Google sign-in.'); process.exit(1); }, 10 * 60 * 1000).unref();
