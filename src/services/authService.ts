import { DEFAULT_ACCESS_MATRIX } from "@/constants/accessMatrix";
import { DEMO_ACCOUNTS } from "@/constants/demoAccounts";
import {
  AccessAction,
  AccessMatrix,
  AuthSession,
  MenuKey,
  UserRole,
} from "@/types/auth";

export const AUTH_STORAGE_KEY = "baznas_bedah_rumah_auth";
const ACCESS_MATRIX_KEY = "baznas_bedah_rumah_access_matrix_v1";
const LOGIN_ATTEMPT_KEY = "baznas_bedah_rumah_login_attempts";

const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // NFR-02: 30 menit tidak aktif
const MAX_FAILED_ATTEMPTS = 5; // NFR-02: kunci akun setelah 5x gagal login
const LOCK_DURATION_MS = 5 * 60 * 1000;

interface LoginAttemptState {
  count: number;
  lockedUntil: number | null;
}

function getAttemptState(): LoginAttemptState {
  if (typeof window === "undefined") return { count: 0, lockedUntil: null };
  try {
    const raw = window.localStorage.getItem(LOGIN_ATTEMPT_KEY);
    return raw ? (JSON.parse(raw) as LoginAttemptState) : { count: 0, lockedUntil: null };
  } catch {
    return { count: 0, lockedUntil: null };
  }
}

function saveAttemptState(state: LoginAttemptState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LOGIN_ATTEMPT_KEY, JSON.stringify(state));
}

export function clearLoginLock(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(LOGIN_ATTEMPT_KEY);
}

export function loginWithCredentials(
  identifierInput: string,
  passwordInput: string
): { ok: true; session: AuthSession } | { ok: false; message: string } {
  const attempts = getAttemptState();
  const now = Date.now();

  if (attempts.lockedUntil && now < attempts.lockedUntil) {
    const sisaMenit = Math.ceil((attempts.lockedUntil - now) / 60000);
    return {
      ok: false,
      message: `Akun dikunci sementara setelah 5x gagal masuk. Coba lagi dalam ${sisaMenit} menit.`,
    };
  }

  const identifier = identifierInput.trim().toLowerCase();

  // Mendukung username singkat (misal "superadmin") maupun email lengkap BRD ("superadmin@baznasbazisdki.id")
  // serta alias lama "admin" / "baznas2026"
  const matched =
    DEMO_ACCOUNTS.find(
      (acc) =>
        acc.username.toLowerCase() === identifier ||
        acc.email.toLowerCase() === identifier
    ) ||
    (identifier === "admin" && passwordInput === "baznas2026"
      ? DEMO_ACCOUNTS[0]
      : undefined);

  const isPasswordMatch =
    matched &&
    (passwordInput === matched.password ||
      (identifier === "admin" && passwordInput === "baznas2026"));

  if (!matched || !isPasswordMatch) {
    const nextCount = (attempts.lockedUntil && now >= attempts.lockedUntil ? 0 : attempts.count) + 1;
    if (nextCount >= MAX_FAILED_ATTEMPTS) {
      saveAttemptState({ count: nextCount, lockedUntil: now + LOCK_DURATION_MS });
      return {
        ok: false,
        message: "Gagal masuk 5 kali berturut-turut. Akun dikunci selama 5 menit.",
      };
    }

    saveAttemptState({ count: nextCount, lockedUntil: null });
    return {
      ok: false,
      message: `Username atau password salah (percobaan ${nextCount} dari ${MAX_FAILED_ATTEMPTS}).`,
    };
  }

  clearLoginLock();

  const session: AuthSession = {
    username: matched.username,
    email: matched.email,
    nama: matched.nama,
    role: matched.role,
    roleLabel: matched.roleLabel,
    wilayah: matched.wilayah,
    vendorId: matched.vendorId,
    vendorNama: matched.vendorNama,
    isDemo: true,
    loginAt: new Date().toISOString(),
    lastActivityAt: now,
  };

  if (typeof window !== "undefined") {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  }

  return { ok: true, session };
}

export function getAuthSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;

    // Migrasi sesi lama jika belum memiliki role
    if (!parsed.role) {
      return null;
    }

    const now = Date.now();
    if (parsed.lastActivityAt && now - parsed.lastActivityAt > SESSION_TIMEOUT_MS) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function touchAuthSession(): void {
  if (typeof window === "undefined") return;
  const session = getAuthSession();
  if (!session) return;
  session.lastActivityAt = Date.now();
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function logoutSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function loadAccessMatrix(): AccessMatrix {
  if (typeof window === "undefined") return DEFAULT_ACCESS_MATRIX;
  try {
    const raw = window.localStorage.getItem(ACCESS_MATRIX_KEY);
    return raw ? (JSON.parse(raw) as AccessMatrix) : DEFAULT_ACCESS_MATRIX;
  } catch {
    return DEFAULT_ACCESS_MATRIX;
  }
}

export function saveAccessMatrix(matrix: AccessMatrix): void {
  if (typeof window === "undefined") return;
  // FR-68: Hak akses Super Admin pada pengaturan tidak dapat dihapus
  matrix.pengaturan.superadmin = { input: true, approve: true, view: true };
  window.localStorage.setItem(ACCESS_MATRIX_KEY, JSON.stringify(matrix));
}

export function resetAccessMatrix(): AccessMatrix {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(ACCESS_MATRIX_KEY);
  }
  return DEFAULT_ACCESS_MATRIX;
}

export function canAccessMenu(
  role: UserRole,
  menuKey: MenuKey,
  action: AccessAction = "view"
): boolean {
  const matrix = loadAccessMatrix();
  return Boolean(matrix[menuKey]?.[role]?.[action]);
}
