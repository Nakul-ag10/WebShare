// All crypto happens in the browser using the Web Crypto API (AES-GCM 256-bit)
// The key NEVER touches the signaling server — it lives only in the URL #hash

// ── KEY GENERATION (Sender) ────────────────────────────────────────────────
// Call once when creating a room. Returns the CryptoKey object (used to encrypt)
// and a base64 string (put in the URL hash for the receiver to import).
export async function generateKey() {
  const key = await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,               // extractable so we can export to base64
    ['encrypt', 'decrypt']
  );
  const raw = await crypto.subtle.exportKey('raw', key);
  const b64 = btoa(String.fromCharCode(...new Uint8Array(raw)));
  return { key, b64 };
}

// ── KEY IMPORT (Receiver) ──────────────────────────────────────────────────
// Receiver reads b64 from window.location.hash and calls this.
export async function importKey(b64) {
  const raw = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return crypto.subtle.importKey(
    'raw', raw,
    { name: 'AES-GCM' },
    false,              // not extractable on receiver side
    ['decrypt']
  );
}

// ── ENCRYPT CHUNK (Sender) ─────────────────────────────────────────────────
// Each chunk gets a fresh random 12-byte IV prepended to the ciphertext.
// Layout of returned buffer: [ IV (12 bytes) | ciphertext (n bytes) ]
export async function encryptChunk(key, buffer) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    buffer
  );
  const result = new Uint8Array(12 + ciphertext.byteLength);
  result.set(iv, 0);
  result.set(new Uint8Array(ciphertext), 12);
  return result.buffer;
}

// ── DECRYPT CHUNK (Receiver) ───────────────────────────────────────────────
// Splits the IV off the front, then decrypts the rest.
export async function decryptChunk(key, buffer) {
  const iv = new Uint8Array(buffer, 0, 12);
  const data = new Uint8Array(buffer, 12);
  return crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    data
  );
}

// ── SHA-256 CHUNK HASH ─────────────────────────────────────────────────────
// Called on the RAW buffer (before encryption on sender, after decryption on receiver).
// Returns a hex string like "a3f9b1c2..."
export async function hashChunk(buffer) {
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}