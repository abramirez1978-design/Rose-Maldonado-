const BASE = process.env.EXPO_PUBLIC_BACKEND_URL;

export type User = {
  id: string;
  email: string;
  name: string;
  avatar_initials: string;
  balance_cents: number;
  created_at: string;
};

export type Contact = {
  id: string;
  name: string;
  handle: string;
  initials: string;
};

export type Transaction = {
  id: string;
  user_id: string;
  counterparty_name: string;
  counterparty_handle: string;
  counterparty_initials: string;
  amount_cents: number;
  direction: 'sent' | 'received';
  category: string;
  note?: string;
  created_at: string;
  status: 'completed' | 'pending';
};

async function req<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  login: (email: string, name?: string) =>
    req<User>('/auth/login', { method: 'POST', body: JSON.stringify({ email, name }) }),
  getUser: (id: string) => req<User>(`/users/${id}`),
  addFunds: (id: string, amount_cents: number) =>
    req<User>(`/users/${id}/add-funds`, { method: 'POST', body: JSON.stringify({ amount_cents }) }),
  getContacts: () => req<Contact[]>(`/contacts`),
  createTransaction: (payload: {
    user_id: string;
    counterparty_name: string;
    counterparty_handle?: string;
    counterparty_initials?: string;
    amount_cents: number;
    direction: 'sent' | 'received';
    category?: string;
    note?: string;
  }) => req<Transaction>('/transactions', { method: 'POST', body: JSON.stringify(payload) }),
  listTransactions: (userId: string, direction?: 'sent' | 'received') => {
    const q = direction ? `?direction=${direction}` : '';
    return req<Transaction[]>(`/users/${userId}/transactions${q}`);
  },
  getTransaction: (id: string) => req<Transaction>(`/transactions/${id}`),
};

export function formatUsd(cents: number): string {
  const dollars = cents / 100;
  return dollars.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}
