'use strict';

const fs = require('node:fs');
const html = fs.readFileSync('index.html', 'utf8');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(!/signInWithRedirect\s*\(/.test(html),
  'Google login must not start a redirect flow in the Safari PWA.');
assert(/firebaseAuth\.getRedirectResult\(\)/.test(html),
  'Startup must await Firebase auth initialization so a persisted local session is restored.');
assert(!/signInWithRedirect\s*\(/.test(html),
  'Google login must not start a redirect flow in the Safari PWA.');

const providerSetup = html.indexOf("provider.setCustomParameters({ prompt: 'select_account' })");
assert(providerSetup >= 0, 'Google login must explicitly request account selection.');

const signOutStart = html.indexOf('if (isGoogleUserSession()) {', html.indexOf('async function toggleGoogleSignIn()'));
const signOutEnd = html.indexOf('\n      }', signOutStart);
assert(signOutStart >= 0 && signOutEnd > signOutStart, 'Could not locate Google sign-out branch.');
const signOutBranch = html.slice(signOutStart, signOutEnd);
assert(/await firebaseAuth\.signOut\(\)/.test(signOutBranch),
  'Google sign-out must clear the active Firebase session.');
assert(!/ensureFirebaseAuthentication\s*\(/.test(signOutBranch),
  'Google sign-out must not immediately create an anonymous session before the next Google popup.');

assert(/firebaseAuth\.getRedirectResult\(\)[\s\S]*?firebaseAuth\.setPersistence\(firebase\.auth\.Auth\.Persistence\.LOCAL\)[\s\S]*?ensureFirebaseAuthentication\(\)/.test(html),
  'Startup must restore the persisted local session before establishing an anonymous visitor session.');
assert(/current\.linkWithPopup\(provider\)/.test(html),
  'An existing anonymous visitor must retain the account-linking path.');
assert(/firebaseAuth\.signInWithPopup\(provider\)/.test(html),
  'A signed-out user must retain the direct Google popup sign-in path.');

console.log('✓ Google auth uses popup-only flow, explicit account selection, and safe sign-out transition');
