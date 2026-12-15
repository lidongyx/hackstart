export type Sub2ApiUser = {
  id?: number | string;
  email?: string;
  nickname?: string;
  username?: string;
  avatar_url?: string;
  role?: string;
  [key: string]: unknown;
};

type AuthResponse = {
  data?: Sub2ApiUser | null;
  user?: Sub2ApiUser | null;
};

const AUTH_TOKEN_KEY = 'auth_token';
const AUTH_USER_KEY = 'auth_user';
const REFRESH_TOKEN_KEY = 'refresh_token';
const TOKEN_EXPIRES_AT_KEY = 'token_expires_at';
const RETURN_HASH_KEY = 'return_hash';
const DEFAULT_AUTH_API_URL = 'https://hackstart.org/api/v1/auth/me';

let authApiURL = DEFAULT_AUTH_API_URL;
let refreshApiURL = 'https://hackstart.org/api/v1/auth/refresh';
let sub2ApiBaseURL = 'https://hackstart.org/api/v1';
const trustedAuthOrigins = new Set<string>([
  'https://hackstart.org',
  'https://www.hackstart.org',
  'https://i.hackstart.org',
  'https://hackadmin.hackweek.org',
]);
const trustedSsoReferrerOrigins = new Set<string>([
  'https://hackstart.org',
  'https://www.hackstart.org',
  'https://i.hackstart.org',
]);

function registerTrustedOrigin(urlValue?: string): void {
  const normalized = urlValue?.trim();
  if (!normalized) return;
  try {
    const parsed = new URL(normalized, typeof window !== 'undefined' ? window.location.origin : 'https://i.hackstart.org');
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      trustedAuthOrigins.add(parsed.origin);
    }
  } catch {
    // Ignore invalid URL strings.
  }
}

function isTrustedAuthRequest(input: RequestInfo | URL): boolean {
  const raw = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
  const currentOrigin = typeof window !== 'undefined' && window.location?.origin ? window.location.origin : 'https://i.hackstart.org';
  try {
    const target = new URL(raw, currentOrigin);
    if (target.origin === currentOrigin) return true;
    return trustedAuthOrigins.has(target.origin);
  } catch {
    return false;
  }
}

function isTrustedSsoReferrer(): boolean {
  if (typeof document === 'undefined' || !document.referrer) return false;
  try {
    const refOrigin = new URL(document.referrer).origin;
    if (typeof window !== 'undefined' && window.location?.origin && refOrigin === window.location.origin) {
      return true;
    }
    return trustedSsoReferrerOrigins.has(refOrigin);
  } catch {
    return false;
  }
}
let refreshPromise: Promise<boolean> | null = null;
let currentUserPromise: Promise<Sub2ApiUser | null> | null = null;
let cachedUser: Sub2ApiUser | null | undefined = undefined;
let cachedUserToken: string | null = null;
let cachedUserAt = 0;
const CURRENT_USER_CACHE_TTL_MS = 30_000;
const AUTH_CHANGED_EVENT = 'hackstart:auth-changed';

function resetCurrentUserCache(): void {
  currentUserPromise = null;
  cachedUser = undefined;
  cachedUserToken = null;
  cachedUserAt = 0;
}

export function configureSub2ApiAuth(url?: string, baseURL?: string, hackadminBaseURL?: string): void {
  const normalized = url?.trim();
  if (normalized) {
    authApiURL = normalized;
    registerTrustedOrigin(normalized);
  }
  if (baseURL) {
    sub2ApiBaseURL = baseURL.replace(/\/$/, '');
    refreshApiURL = `${sub2ApiBaseURL}/auth/refresh`;
    registerTrustedOrigin(sub2ApiBaseURL);
  }
  if (hackadminBaseURL) {
    registerTrustedOrigin(hackadminBaseURL);
  }
}

type LoginPayload = {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  user?: Sub2ApiUser;
};

type LoginResponse = LoginPayload & {
  data?: LoginPayload | null;
  message?: string;
  error?: string;
};

export type Sub2ApiLoginResult = {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  user?: Sub2ApiUser;
};

export async function loginWithSub2Api(email: string, password: string): Promise<Sub2ApiLoginResult> {
  const response = await fetch(`${sub2ApiBaseURL}/auth/login`, {
    method: 'POST',
    credentials: 'omit',
    headers: {'Accept': 'application/json', 'Content-Type': 'application/json'},
    body: JSON.stringify({email, password}),
  });
  const body = await response.json().catch(() => ({})) as LoginResponse;
  const payload = body.data && typeof body.data === 'object' ? body.data : body;
  if (!response.ok || !payload.access_token) throw new Error(body.message || body.error || '登录失败，请检查邮箱和密码');

  const result: Sub2ApiLoginResult = {
    access_token: payload.access_token,
    refresh_token: payload.refresh_token,
    expires_in: payload.expires_in,
    user: payload.user,
  };
  window.localStorage.setItem(AUTH_TOKEN_KEY, result.access_token);
  if (result.refresh_token) window.localStorage.setItem(REFRESH_TOKEN_KEY, result.refresh_token);
  if (result.expires_in) window.localStorage.setItem(TOKEN_EXPIRES_AT_KEY, String(Date.now() + result.expires_in * 1000));
  if (result.user) window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(result.user));
  notifySub2ApiAuthChanged();
  return result;
}

export async function sendSub2ApiVerifyCode(email: string): Promise<{message: string; countdown: number}> {
  const response = await fetch(`${sub2ApiBaseURL}/auth/send-verify-code`, {
    method: 'POST',
    credentials: 'omit',
    headers: {'Accept': 'application/json', 'Content-Type': 'application/json'},
    body: JSON.stringify({email}),
  });
  const body = await response.json().catch(() => ({})) as {
    data?: {message?: string; countdown?: number};
    message?: string;
    error?: string;
  };
  if (!response.ok) {
    throw new Error(body.message || body.error || '验证码发送失败，请检查邮箱地址后重试');
  }
  return {
    message: body.data?.message || body.message || '验证码已发送，请查收邮箱（含垃圾邮件箱）',
    countdown: Number(body.data?.countdown) > 0 ? Number(body.data?.countdown) : 60,
  };
}

export async function registerWithSub2Api(params: {
  email: string;
  password: string;
  verifyCode: string;
  affCode?: string;
}): Promise<Sub2ApiLoginResult> {
  const payloadBody: Record<string, string> = {
    email: params.email,
    password: params.password,
    verify_code: params.verifyCode,
  };
  if (params.affCode?.trim()) {
    payloadBody.aff_code = params.affCode.trim();
  }
  const response = await fetch(`${sub2ApiBaseURL}/auth/register`, {
    method: 'POST',
    credentials: 'omit',
    headers: {'Accept': 'application/json', 'Content-Type': 'application/json'},
    body: JSON.stringify(payloadBody),
  });
  const body = await response.json().catch(() => ({})) as LoginResponse;
  const payload = body.data && typeof body.data === 'object' ? body.data : body;
  if (!response.ok || !payload.access_token) {
    throw new Error(body.message || body.error || '注册失败，请检查邮箱验证码和密码');
  }
  const result: Sub2ApiLoginResult = {
    access_token: payload.access_token,
    refresh_token: payload.refresh_token,
    expires_in: payload.expires_in,
    user: payload.user,
  };
  window.localStorage.setItem(AUTH_TOKEN_KEY, result.access_token);
  if (result.refresh_token) window.localStorage.setItem(REFRESH_TOKEN_KEY, result.refresh_token);
  if (result.expires_in) window.localStorage.setItem(TOKEN_EXPIRES_AT_KEY, String(Date.now() + result.expires_in * 1000));
  if (result.user) window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(result.user));
  notifySub2ApiAuthChanged();
  return result;
}

export function consumeAuthTokenFromFragment(): void {
  if (typeof window === 'undefined' || !window.location.hash) return;

  const params = new URLSearchParams(window.location.hash.slice(1));
  const token = (params.get(AUTH_TOKEN_KEY) || params.get('access_token'))?.trim();
  if (!token) return;

  const returnHash = params.get(RETURN_HASH_KEY)?.trim() || '';
  const restoredHash = returnHash.startsWith('#') ? returnHash : '';
  window.history.replaceState(
    window.history.state,
    document.title,
    `${window.location.pathname}${window.location.search}${restoredHash}`,
  );

  // Reject fragment tokens from untrusted/absent referrers to prevent
  // session fixation (e.g., an attacker linking a victim to /membership/#access_token=...).
  if (!isTrustedSsoReferrer()) return;

  window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  window.localStorage.removeItem(AUTH_USER_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  window.localStorage.removeItem(TOKEN_EXPIRES_AT_KEY);
  const refreshToken = params.get(REFRESH_TOKEN_KEY)?.trim();
  if (refreshToken) window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  const expiresIn = Number(params.get('expires_in'));
  if (Number.isFinite(expiresIn) && expiresIn > 0) {
    window.localStorage.setItem(TOKEN_EXPIRES_AT_KEY, String(Date.now() + expiresIn * 1000));
  }
}

export function notifySub2ApiAuthChanged(): void {
  resetCurrentUserCache();
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function clearSub2ApiAuth(): void {
  resetCurrentUserCache();
  if (typeof window === 'undefined') return;
  for (const key of [AUTH_TOKEN_KEY, AUTH_USER_KEY, REFRESH_TOKEN_KEY, TOKEN_EXPIRES_AT_KEY]) window.localStorage.removeItem(key);
  notifySub2ApiAuthChanged();
}

export function buildSub2ApiLoginURL(loginURL: string, returnURL: string): string {
  const target = new URL(loginURL, 'https://hackstart.org');
  target.searchParams.set('redirect', returnURL);
  return target.toString();
}

export function getSub2ApiToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(AUTH_TOKEN_KEY);
}

export function getStoredSub2ApiUser(): Sub2ApiUser | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(AUTH_USER_KEY);
  if (!raw) return null;
  try {
    const user = JSON.parse(raw) as Sub2ApiUser;
    return user && typeof user === 'object' ? user : null;
  } catch {
    return null;
  }
}

export function getSub2ApiAuthHeaders(init?: HeadersInit): Headers {
  const headers = new Headers(init);
  const token = getSub2ApiToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return headers;
}

async function refreshAccessToken(): Promise<boolean> {
  const token = window.localStorage.getItem(REFRESH_TOKEN_KEY);
  const oldAccessToken = getSub2ApiToken();
  if (!token) return false;
  const response = await fetch(refreshApiURL, {
    method: 'POST', credentials: 'omit',
    headers: {'Accept': 'application/json', 'Content-Type': 'application/json'},
    body: JSON.stringify({refresh_token: token}),
  });
  const body = await response.json() as {data?: {access_token?: string; refresh_token?: string; expires_in?: number}};
  if (getSub2ApiToken() !== oldAccessToken) return Boolean(getSub2ApiToken());
  if (!response.ok || !body.data?.access_token || !body.data.refresh_token) {
    if (response.status === 401 || response.status === 403) clearSub2ApiAuth();
    return false;
  }
  window.localStorage.setItem(AUTH_TOKEN_KEY, body.data.access_token);
  window.localStorage.setItem(REFRESH_TOKEN_KEY, body.data.refresh_token);
  window.localStorage.removeItem(TOKEN_EXPIRES_AT_KEY);
  if (body.data.expires_in && body.data.expires_in > 0) window.localStorage.setItem(TOKEN_EXPIRES_AT_KEY, String(Date.now() + body.data.expires_in * 1000));
  return true;
}

export async function sub2ApiFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const trusted = isTrustedAuthRequest(input);
  const token = trusted ? getSub2ApiToken() : null;
  const send = () => fetch(input, {
    ...init,
    credentials: 'omit',
    headers: trusted ? getSub2ApiAuthHeaders(init.headers) : new Headers(init.headers),
  });
  const response = await send();
  if (!trusted || response.status !== 401 || !token || init.signal?.aborted) return response;
  if (getSub2ApiToken() !== token) return getSub2ApiToken() ? send() : response;
  if (typeof window === 'undefined' || !window.localStorage.getItem(REFRESH_TOKEN_KEY)) return response;
  refreshPromise ??= refreshAccessToken().catch(() => false).finally(() => {refreshPromise = null;});
  const refreshed = await refreshPromise;
  return refreshed && !init.signal?.aborted ? send() : response;
}

function unwrapUser(payload: AuthResponse | Sub2ApiUser | null): Sub2ApiUser | null {
  if (!payload || typeof payload !== 'object') return null;
  const record = payload as Record<string, unknown>;
  if (Object.prototype.hasOwnProperty.call(record, 'data')) return (record.data as Sub2ApiUser | null) || null;
  if (Object.prototype.hasOwnProperty.call(record, 'user')) return (record.user as Sub2ApiUser | null) || null;
  return payload as Sub2ApiUser;
}

export async function fetchCurrentSub2ApiUser(signal?: AbortSignal): Promise<Sub2ApiUser | null> {
  const token = getSub2ApiToken();
  if (!token) {
    resetCurrentUserCache();
    return null;
  }
  if (cachedUser !== undefined && cachedUserToken === token && Date.now() - cachedUserAt < CURRENT_USER_CACHE_TTL_MS) {
    return cachedUser;
  }
  if (!currentUserPromise || cachedUserToken !== token) {
    cachedUserToken = token;
    currentUserPromise = (async () => {
      const response = await sub2ApiFetch(authApiURL, {
        headers: {Accept: 'application/json'},
      });
      if (response.status === 401) {
        clearSub2ApiAuth();
        return null;
      }
      if (!response.ok) throw new Error(`无法确认登录状态（HTTP ${response.status}）`);
      const user = unwrapUser(await response.json() as AuthResponse | Sub2ApiUser | null);
      if (getSub2ApiToken() === token) {
        cachedUser = user;
        cachedUserAt = Date.now();
        if (user && typeof window !== 'undefined') {
          window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
        }
      }
      return user;
    })().finally(() => {
      currentUserPromise = null;
    });
  }
  if (!signal) return currentUserPromise;
  if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
  return new Promise<Sub2ApiUser | null>((resolve, reject) => {
    const onAbort = () => reject(new DOMException('Aborted', 'AbortError'));
    signal.addEventListener('abort', onAbort, {once: true});
    currentUserPromise!.then(
      (value) => { signal.removeEventListener('abort', onAbort); resolve(value); },
      (error) => { signal.removeEventListener('abort', onAbort); reject(error); },
    );
  });
}

export function subscribeToSub2ApiAuth(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;

  const watchedKeys = new Set([
    AUTH_TOKEN_KEY,
    AUTH_USER_KEY,
    REFRESH_TOKEN_KEY,
    TOKEN_EXPIRES_AT_KEY,
  ]);
  const handleStorage = (event: StorageEvent) => {
    if (event.storageArea === window.localStorage && watchedKeys.has(event.key || '')) onChange();
  };

  window.addEventListener('storage', handleStorage);
  window.addEventListener(AUTH_CHANGED_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(AUTH_CHANGED_EVENT, onChange);
  };
}
