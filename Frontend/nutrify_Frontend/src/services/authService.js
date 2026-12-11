import { apiRequest, TOKEN_STORAGE_KEY } from './apiClient';

/**
 * Decodes the JWT payload (without verifying signature) to read { id, role, email }.
 * Returns null if token is missing or malformed.
 */
export function decodeTokenUser(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    );
    const decoded = JSON.parse(jsonPayload);
    if (!decoded?.id) return null;
    if (typeof decoded.exp === 'number' && decoded.exp * 1000 <= Date.now()) {
      return null;
    }
    return {
      id: decoded.id,
      email: decoded.email || '',
      role: decoded.role || 'user',
    };
  } catch {
    return null;
  }
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

/**
 * POST /login
 * Request: { email, password }
 * Response: { message, Token }
 */
export async function loginUser({ email, password }) {
  const payload = await apiRequest('/api/users/login', {
    method: 'POST',
    auth: false,
    body: {
      email: email.trim(),
      password,
    },
  });

  const token = payload?.Token ?? payload?.token;
  if (!token) {
    throw new Error('Authentication succeeded, but no session token was returned.');
  }

  localStorage.setItem(TOKEN_STORAGE_KEY, token);

  return {
    message: payload?.message || 'The login is successful',
    token,
    user: decodeTokenUser(token),
  };
}

/**
 * POST /register
 * Request: { name, age, email, password, height, weight, role }
 * Response: 201 "User created"
 */
export async function registerUser({
  name,
  age,
  email,
  password,
  height,
  weight,
  role = 'user',
}) {
  const payload = await apiRequest('/api/users/register', {
    method: 'POST',
    auth: false,
    body: {
      name: name.trim(),
      age: Number(age),
      email: email.trim(),
      password,
      height: Number(height),
      weight: Number(weight),
      role,
    },
  });

  return {
    message:
      typeof payload === 'string'
        ? payload
        : payload?.message || 'User created',
  };
}

let usersInFlight = null;

/**
 * GET /users (Admin only)
 */
export async function getAllUsers() {
  if (usersInFlight) return usersInFlight;
  usersInFlight = apiRequest('/api/users/users', { method: 'GET' })
    .then((data) => (Array.isArray(data) ? data : []))
    .finally(() => {
      usersInFlight = null;
    });
  return usersInFlight;
}
