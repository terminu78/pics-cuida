import { useEffect, useState } from 'preact/hooks';

/**
 * Diário de humor. Fica só neste aparelho, numa chave separada do resto do app.
 *
 * Sem senha: as anotações ficam guardadas como texto no armazenamento do navegador.
 * Com senha: ficam cifradas com AES-GCM 256. A chave é derivada da senha com PBKDF2-SHA-256
 * (sal aleatório, muitas iterações) e nunca é gravada: só existe na memória enquanto o diário
 * está aberto. A senha não pode ser recuperada; esquecê-la só permite apagar o diário.
 */
export const DIARY_KEY = 'pics-cuida:diario';
const ITERATIONS = 400_000;
const MAX_ENTRIES = 1500;
export const MAX_TEXT = 1000;

export type Mood = 1 | 2 | 3 | 4 | 5;
export interface DiaryEntry {
  id: string;
  /** Momento do registro (ms desde 1970). */
  t: number;
  mood: Mood;
  text: string;
}

interface PlainBox {
  v: 1;
  enc: false;
  entries: DiaryEntry[];
}
interface LockedBox {
  v: 1;
  enc: true;
  it: number;
  salt: string;
  iv: string;
  data: string;
}
type Box = PlainBox | LockedBox;

export type DiaryStatus = 'open' | 'locked';

// ---------- estado em memória ----------
let entries: DiaryEntry[] = [];
let key: CryptoKey | null = null;
let salt: Uint8Array | null = null;
let iterations = ITERATIONS;
let status: DiaryStatus = 'open';
let hasPassword = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

// ---------- utilitários ----------
const b64 = (u: Uint8Array) => {
  // em partes: espalhar um array grande de uma vez estoura a pilha em celulares
  let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
};
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const isB64 = (s: unknown, max: number): s is string => typeof s === 'string' && s.length <= max && /^[A-Za-z0-9+/=]*$/.test(s);

/** Valida cada anotação: dado estranho é descartado em vez de quebrar a tela. */
function cleanEntries(raw: unknown): DiaryEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: DiaryEntry[] = [];
  for (const e of raw) {
    if (!e || typeof e !== 'object') continue;
    const r = e as Record<string, unknown>;
    if (typeof r.id !== 'string' || r.id.length > 30) continue;
    if (typeof r.t !== 'number' || !Number.isFinite(r.t) || r.t < 0) continue;
    if (![1, 2, 3, 4, 5].includes(r.mood as number)) continue;
    out.push({ id: r.id, t: r.t, mood: r.mood as Mood, text: typeof r.text === 'string' ? r.text.slice(0, MAX_TEXT) : '' });
  }
  return out.sort((a, b) => b.t - a.t).slice(0, MAX_ENTRIES);
}

function readBox(): Box | null {
  try {
    const txt = localStorage.getItem(DIARY_KEY);
    if (!txt) return null;
    const r = JSON.parse(txt) as Record<string, unknown>;
    if (r?.enc === true) {
      if (!isB64(r.salt, 64) || !isB64(r.iv, 64) || !isB64(r.data, 8_000_000)) return null;
      const it = typeof r.it === 'number' && Number.isInteger(r.it) && r.it >= 100_000 && r.it <= 5_000_000 ? r.it : ITERATIONS;
      return { v: 1, enc: true, it, salt: r.salt, iv: r.iv, data: r.data };
    }
    return { v: 1, enc: false, entries: cleanEntries(r?.entries) };
  } catch {
    return null;
  }
}

function writeBox(box: Box) {
  try {
    localStorage.setItem(DIARY_KEY, JSON.stringify(box));
    return true;
  } catch {
    return false; // armazenamento cheio ou bloqueado
  }
}

async function deriveKey(pass: string, s: Uint8Array, it: number) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: s as BufferSource, iterations: it, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, [
    'encrypt',
    'decrypt',
  ]);
}

/** Grava o estado atual: cifrado se houver senha. Cada gravação usa um IV novo. */
async function persist(): Promise<boolean> {
  if (!hasPassword) return writeBox({ v: 1, enc: false, entries });
  if (!key || !salt) return false;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(entries))));
  return writeBox({ v: 1, enc: true, it: iterations, salt: b64(salt), iv: b64(iv), data: b64(data) });
}

// ---------- carregar ----------
function init() {
  const box = readBox();
  if (box?.enc) {
    hasPassword = true;
    status = 'locked';
    iterations = box.it;
    entries = [];
  } else {
    hasPassword = false;
    status = 'open';
    entries = box ? box.entries : [];
  }
}
if (typeof window !== 'undefined') init();

// ---------- ações ----------
export async function unlock(pass: string): Promise<boolean> {
  const box = readBox();
  if (!box?.enc) return true;
  try {
    const s = unb64(box.salt);
    const k = await deriveKey(pass, s, box.it);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, k, unb64(box.data));
    entries = cleanEntries(JSON.parse(new TextDecoder().decode(plain)));
    key = k;
    salt = s;
    iterations = box.it;
    status = 'open';
    emit();
    return true;
  } catch {
    return false; // senha errada (a verificação do AES-GCM falha) ou dado corrompido
  }
}

/** Tranca: apaga da memória a chave e as anotações abertas. */
export function lock() {
  if (!hasPassword) return;
  key = null;
  entries = [];
  status = 'locked';
  emit();
}

export async function setPassword(pass: string): Promise<boolean> {
  if (status !== 'open') return false;
  const s = crypto.getRandomValues(new Uint8Array(16));
  const k = await deriveKey(pass, s, ITERATIONS);
  const prev = { key, salt, iterations, hasPassword };
  key = k;
  salt = s;
  iterations = ITERATIONS;
  hasPassword = true;
  if (!(await persist())) {
    ({ key, salt, iterations, hasPassword } = prev);
    return false;
  }
  emit();
  return true;
}

export async function removePassword(): Promise<boolean> {
  if (status !== 'open') return false;
  hasPassword = false;
  key = null;
  salt = null;
  const ok = await persist();
  emit();
  return ok;
}

export async function addEntry(mood: Mood, text: string): Promise<boolean> {
  if (status !== 'open') return false;
  const now = Date.now();
  entries = [{ id: now.toString(36), t: now, mood, text: text.trim().slice(0, MAX_TEXT) }, ...entries].slice(0, MAX_ENTRIES);
  const ok = await persist();
  emit();
  return ok;
}

export async function deleteEntry(id: string): Promise<boolean> {
  if (status !== 'open') return false;
  entries = entries.filter((e) => e.id !== id);
  const ok = await persist();
  emit();
  return ok;
}

/** Para quem esqueceu a senha: apaga o diário e recomeça sem senha. */
export function wipeDiary() {
  try {
    localStorage.removeItem(DIARY_KEY);
  } catch {
    /* ignora */
  }
  key = null;
  salt = null;
  hasPassword = false;
  entries = [];
  status = 'open';
  emit();
}

// tranca sozinho se o app ficar em segundo plano por 1 minuto
if (typeof document !== 'undefined') {
  let t: number | undefined;
  document.addEventListener('visibilitychange', () => {
    clearTimeout(t);
    if (document.hidden && hasPassword) t = window.setTimeout(lock, 60_000);
  });
}

export function useDiary() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    return () => listeners.delete(l);
  }, []);
  return { status, hasPassword, entries };
}
