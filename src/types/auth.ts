export type UserRole =
  | "superadmin"
  | "adminprovinsi"
  | "verifikator"
  | "adminwilayah"
  | "pimpinan"
  | "vendor";

export type AccessAction = "input" | "approve" | "view";

export type MenuKey =
  | "dashboard"
  | "pengajuan"
  | "verifikasi"
  | "rab_persetujuan"
  | "pencairan"
  | "vendor"
  | "laporan"
  | "pengaturan";

export interface RolePermission {
  input: boolean;
  approve: boolean;
  view: boolean;
}

export type AccessMatrix = Record<MenuKey, Record<UserRole, RolePermission>>;

export interface AuthSession {
  username: string;
  email: string;
  nama: string;
  role: UserRole;
  roleLabel: string;
  wilayah?: string;
  vendorId?: string;
  vendorNama?: string;
  isDemo: boolean;
  loginAt: string;
  lastActivityAt: number;
}

export interface DemoAccount {
  username: string;
  email: string;
  password: string;
  nama: string;
  role: UserRole;
  roleLabel: string;
  wilayah?: string;
  vendorId?: string;
  vendorNama?: string;
  ringkasanAkses: string;
}
