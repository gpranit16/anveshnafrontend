// ═══════════════════════════════════════════════════════════════
//  app.js — Shared utilities, Socket.IO, Toast notifications
// ═══════════════════════════════════════════════════════════════

const runtimeConfig = (typeof window !== 'undefined' && window.RUNTIME_CONFIG) ? window.RUNTIME_CONFIG : {};
const API_BASE_URL = (runtimeConfig.API_BASE_URL || '').replace(/\/+$/, '');
const SOCKET_URL = (runtimeConfig.SOCKET_URL || API_BASE_URL || '').replace(/\/+$/, '');

// ── Socket.IO connection ────────────────────────────────────────
const socket = SOCKET_URL ? io(SOCKET_URL) : io();

socket.on('connect', () => console.log('[WS] Connected:', socket.id));
socket.on('disconnect', () => console.log('[WS] Disconnected'));

// ── Toast Notifications ─────────────────────────────────────────
function ensureToastContainer() {
  let c = document.querySelector('.toast-container');
  if (!c) {
    c = document.createElement('div');
    c.className = 'toast-container';
    document.body.appendChild(c);
  }
  return c;
}

function showToast(message, type = 'info', duration = 3500) {
  const container = ensureToastContainer();
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  toast.innerHTML = `<span>${icons[type] || 'ℹ'}</span> <span>${message}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toast-out 0.3s ease-in forwards';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ── API Helper ──────────────────────────────────────────────────
async function api(endpoint, options = {}) {
  const url = endpoint.startsWith('http')
    ? endpoint
    : (API_BASE_URL ? `${API_BASE_URL}/api${endpoint}` : `/api${endpoint}`);
  const adminToken = sessionStorage.getItem('adminToken');
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {})
    },
    ...options
  };

  // Don't set content-type for FormData
  if (options.body instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  const res = await fetch(url, config);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'API Error');
  return data;
}

// ── Active nav link ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === page || (href === '/' && page === 'index.html')) {
      a.classList.add('active');
    }
  });
});

// ── Timestamp formatter ─────────────────────────────────────────
function formatTime(date) {
  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true
  });
}

function timeAgo(date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}
