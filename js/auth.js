// ═══════════════════════════════════════════════════════════════
//  auth.js — Firebase Authentication (Google Sign-In)
// ═══════════════════════════════════════════════════════════════

// Firebase config — uses project-1b3d8
const firebaseConfig = {
  apiKey:      "AIzaSyA5B8RLa6QBRQJg2JHTm_8owWa_O-zIFLQ",
  authDomain:  "project-1b3d8.firebaseapp.com",
  projectId:   "project-1b3d8",
  databaseURL: "https://project-1b3d8-default-rtdb.asia-southeast1.firebasedatabase.app"
};

let firebaseApp = null;
let firebaseAuth = null;
let currentUser = null;

// ── Initialize Firebase ─────────────────────────────────────────
function initFirebaseAuth() {
  if (typeof firebase === 'undefined') {
    console.warn('[AUTH] Firebase SDK not loaded');
    return;
  }

  if (!firebase.apps.length) {
    firebaseApp = firebase.initializeApp(firebaseConfig);
  } else {
    firebaseApp = firebase.apps[0];
  }

  firebaseAuth = firebase.auth();

  // Listen for auth state changes
  firebaseAuth.onAuthStateChanged(user => {
    currentUser = user;
    updateAuthUI(user);
  });
}

// ── Google Sign-In ──────────────────────────────────────────────
async function signInWithGoogle() {
  try {
    const provider = new firebase.auth.GoogleAuthProvider();
    const result = await firebaseAuth.signInWithPopup(provider);
    currentUser = result.user;
    showToast(`Welcome, ${currentUser.displayName}!`, 'success');
    return currentUser;
  } catch (err) {
    console.error('[AUTH]', err);
    showToast('Sign-in failed: ' + err.message, 'error');
    return null;
  }
}

// ── Sign Out ────────────────────────────────────────────────────
async function signOut() {
  try {
    await firebaseAuth.signOut();
    currentUser = null;
    showToast('Signed out', 'info');
  } catch (err) {
    console.error('[AUTH]', err);
  }
}

// ── Update navbar UI ────────────────────────────────────────────
function updateAuthUI(user) {
  const authArea = document.getElementById('auth-area');
  if (!authArea) return;

  if (user) {
    authArea.innerHTML = `
      <div class="nav-user">
        <img src="${user.photoURL || ''}" alt="" onerror="this.style.display='none'" />
        <span>${user.displayName || user.email}</span>
      </div>
      <button class="btn btn-sm" onclick="signOut()">Logout</button>
    `;
  } else {
    authArea.innerHTML = `
      <button class="btn btn-primary btn-sm" onclick="signInWithGoogle()">
        Sign In
      </button>
    `;
  }
}

// ── Check if user is logged in (for protected pages) ────────────
function requireAuth(callback) {
  if (typeof firebase === 'undefined') {
    callback(null);
    return;
  }

  initFirebaseAuth();

  firebaseAuth.onAuthStateChanged(user => {
    if (user) {
      callback(user);
    } else {
      // Redirect to login or show sign-in prompt
      const proceed = confirm('You need to sign in with Google to access this page. Sign in now?');
      if (proceed) {
        signInWithGoogle().then(u => {
          if (u) callback(u);
        });
      } else {
        window.location.href = '/';
      }
    }
  });
}

// ── Auto-init on DOM ready ──────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initFirebaseAuth();
});
