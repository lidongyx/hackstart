import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile(new URL('../src/lib/sub2api-auth.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}}).outputText;
const auth = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
const storage = new Map();
const events = new EventTarget();
let replaced;
globalThis.document = {title: 'HackStart', referrer: 'https://hackstart.org/login'};
globalThis.window = {
  location: {origin: 'https://i.hackstart.org', hash: '', pathname: '/account/', search: '?from=test'},
  history: {state: null, replaceState: (_state, _title, url) => {replaced = url;}},
  localStorage: {getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, String(value)), removeItem: key => storage.delete(key)},
  dispatchEvent: event => events.dispatchEvent(event),
  addEventListener: (...args) => events.addEventListener(...args),
  removeEventListener: (...args) => events.removeEventListener(...args),
};
const json = (body, status = 200) => new Response(JSON.stringify(body), {status, headers: {'content-type': 'application/json'}});

test('login fragment stores access/refresh/expiry and removes tokens from URL', () => {
  storage.clear(); window.location.hash = '#access_token=mock-access&refresh_token=mock-refresh&expires_in=3600';
  auth.consumeAuthTokenFromFragment();
  assert.equal(storage.get('auth_token'), 'mock-access');
  assert.equal(storage.get('refresh_token'), 'mock-refresh');
  assert.ok(Number(storage.get('token_expires_at')) > Date.now());
  assert.equal(replaced, '/account/?from=test');
});

test('login fragment restores the original document anchor after consuming tokens', () => {
  window.location.hash = '#auth_token=mock-access&return_hash=%23intro';
  auth.consumeAuthTokenFromFragment();
  assert.equal(replaced, '/account/?from=test#intro');
});

test('a new legacy login cannot inherit another account refresh token', () => {
  window.location.hash = '#auth_token=legacy-token'; auth.consumeAuthTokenFromFragment();
  assert.equal(storage.get('auth_token'), 'legacy-token');
  assert.equal(storage.has('refresh_token'), false);
  assert.equal(storage.has('token_expires_at'), false);
});

test('document anchors do not change credentials', () => {
  window.location.hash = '#course-section'; auth.consumeAuthTokenFromFragment();
  assert.equal(storage.get('auth_token'), 'legacy-token');
});

test('wrapped login response stores credentials and returns the login payload', async () => {
  storage.clear();
  const previousFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    assert.equal(String(input), 'https://hackstart.org/api/v1/auth/login');
    assert.equal(init.method, 'POST');
    assert.deepEqual(JSON.parse(init.body), {email: 'user@example.com', password: 'secret'});
    return json({
      code: 0,
      message: 'success',
      data: {
        access_token: 'wrapped-access',
        refresh_token: 'wrapped-refresh',
        expires_in: 3600,
        user: {id: 7, email: 'user@example.com'},
      },
    });
  };

  try {
    const result = await auth.loginWithSub2Api('user@example.com', 'secret');
    assert.equal(result.access_token, 'wrapped-access');
    assert.equal(result.refresh_token, 'wrapped-refresh');
    assert.deepEqual(result.user, {id: 7, email: 'user@example.com'});
    assert.equal(storage.get('auth_token'), 'wrapped-access');
    assert.equal(storage.get('refresh_token'), 'wrapped-refresh');
    assert.ok(Number(storage.get('token_expires_at')) > Date.now());
    assert.deepEqual(JSON.parse(storage.get('auth_user')), {id: 7, email: 'user@example.com'});
  } finally {
    globalThis.fetch = previousFetch;
  }
});

test('concurrent 401s refresh once and retry with the rotated bearer', async () => {
  auth.configureSub2ApiAuth(undefined, undefined, 'https://mock.test');
  storage.set('auth_token', 'expired'); storage.set('refresh_token', 'refresh');
  let refreshes = 0;
  globalThis.fetch = async (input, init) => {
    if (String(input).endsWith('/auth/refresh')) {refreshes++; await new Promise(resolve => setTimeout(resolve, 10)); return json({data: {access_token: 'rotated', refresh_token: 'rotated-refresh', expires_in: 60}});}
    assert.equal(init.credentials, 'omit');
    return new Headers(init.headers).get('Authorization') === 'Bearer rotated' ? json({ok: true}) : json({}, 401);
  };
  const results = await Promise.all([auth.sub2ApiFetch('https://mock.test/one'), auth.sub2ApiFetch('https://mock.test/two')]);
  assert.deepEqual(results.map(response => response.status), [200, 200]);
  assert.equal(refreshes, 1); assert.equal(storage.get('refresh_token'), 'rotated-refresh');
});

test('revoked refresh clears credentials and notifies same-tab listeners', async () => {
  storage.set('auth_token', 'expired'); storage.set('refresh_token', 'revoked');
  let notified = 0; const unsubscribe = auth.subscribeToSub2ApiAuth(() => notified++);
  globalThis.fetch = async () => json({}, 401);
  assert.equal((await auth.sub2ApiFetch('https://mock.test/me')).status, 401);
  assert.equal(storage.has('auth_token'), false); assert.equal(storage.has('refresh_token'), false);
  assert.equal(notified, 1); unsubscribe();
});

test('temporary refresh outage preserves credentials without infinite retries', async () => {
  storage.set('auth_token', 'expired'); storage.set('refresh_token', 'valid');
  let requests = 0;
  globalThis.fetch = async input => {requests++; return json({}, String(input).endsWith('/auth/refresh') ? 503 : 401);};
  assert.equal((await auth.sub2ApiFetch('https://mock.test/me')).status, 401);
  assert.equal(requests, 2); assert.equal(storage.get('refresh_token'), 'valid');
});

test('login redirect keeps the new site and deep document URL', () => {
  const url = new URL(auth.buildSub2ApiLoginURL('https://hackstart.org/login', 'https://i.hackstart.org/docs/codexstart/first/#intro'));
  assert.equal(url.origin, 'https://hackstart.org');
  assert.equal(url.searchParams.get('redirect'), 'https://i.hackstart.org/docs/codexstart/first/#intro');
});

test('fragment token from untrusted or absent referrer is rejected and scrubbed', () => {
  storage.clear();
  storage.set('auth_token', 'victim-token');
  const prevReferrer = globalThis.document.referrer;
  try {
    globalThis.document.referrer = 'https://evil.example/phish';
    window.location.hash = '#access_token=attacker-token&refresh_token=attacker-refresh';
    auth.consumeAuthTokenFromFragment();
    assert.equal(storage.get('auth_token'), 'victim-token');
    assert.equal(storage.has('refresh_token'), false);
    assert.equal(replaced, '/account/?from=test');

    globalThis.document.referrer = '';
    window.location.hash = '#access_token=attacker-token-2';
    auth.consumeAuthTokenFromFragment();
    assert.equal(storage.get('auth_token'), 'victim-token');
  } finally {
    globalThis.document.referrer = prevReferrer;
  }
});

test('sub2ApiFetch does not leak Authorization header to untrusted origins', async () => {
  storage.set('auth_token', 'secret-member-token');
  let sentAuth = null;
  globalThis.fetch = async (_input, init) => {
    sentAuth = new Headers(init.headers).get('Authorization');
    return json({ok: true});
  };
  await auth.sub2ApiFetch('https://third-party.example/image.png');
  assert.equal(sentAuth, null);
});

test('sendSub2ApiVerifyCode and registerWithSub2Api work cleanly and store session tokens', async () => {
  storage.clear();
  const previousFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    const body = JSON.parse(init.body);
    if (url === 'https://hackstart.org/api/v1/auth/send-verify-code') {
      assert.deepEqual(body, {email: 'newbie@example.com'});
      return json({code: 0, data: {message: 'sent', countdown: 60}});
    }
    if (url === 'https://hackstart.org/api/v1/auth/register') {
      assert.deepEqual(body, {
        email: 'newbie@example.com',
        password: 'password123',
        verify_code: '654321',
        aff_code: 'XHS01',
      });
      return json({
        code: 0,
        data: {
          access_token: 'reg-access',
          refresh_token: 'reg-refresh',
          expires_in: 7200,
          user: {id: 99, email: 'newbie@example.com'},
        },
      });
    }
    throw new Error(`unexpected url: ${url}`);
  };
  try {
    const codeRes = await auth.sendSub2ApiVerifyCode('newbie@example.com');
    assert.equal(codeRes.countdown, 60);
    const regRes = await auth.registerWithSub2Api({
      email: 'newbie@example.com',
      password: 'password123',
      verifyCode: '654321',
      affCode: 'XHS01',
    });
    assert.equal(regRes.access_token, 'reg-access');
    assert.equal(storage.get('auth_token'), 'reg-access');
    assert.equal(storage.get('refresh_token'), 'reg-refresh');
    assert.deepEqual(JSON.parse(storage.get('auth_user')), {id: 99, email: 'newbie@example.com'});
  } finally {
    globalThis.fetch = previousFetch;
  }
});
