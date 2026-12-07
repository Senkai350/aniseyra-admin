export interface Timestamps { createdAt: string; updatedAt: string }
export interface User extends Timestamps {
  id: number; login: string; nickname: string; aboutMe: string; avatarURL: string; bannerURL: string; roles: string[]; permissions: string[];
}
export interface Role extends Timestamps { id: number; name: string; color: string; permissions: string[] }
export interface Permission extends Timestamps { name: string }
export interface LoginResult { token: string; expiresAt: string; user: User }
export interface Credentials { login: string; password: string }
export type Platform = "windows" | "android" | "linux" | "macos";
export type Architecture = "x64" | "arm64" | "x86" | "arm";
export type Kind = "apk" | "aab" | "exe" | "msi" | "zip" | "appimage" | "deb" | "dmg" | "tar.gz";
export interface Build extends Timestamps {
  id: number; releaseId: number; platform: Platform; architecture: Architecture;
  kind: Kind; fileName: string; size: number; sha256: string;
  signature?: string; downloadUrl: string;
}
export interface Release extends Timestamps {
  id: number; version: string; patchNotes: string; description: string; author: string;
  status: "draft" | "published"; publishedAt?: string; builds: Build[];
}
export interface ReleaseInput { version: string; patchNotes: string; description: string }
export interface BuildInput { platform: Platform; architecture: Architecture; kind: Kind; fileName: string; signature: string }
export type LicenseStatus = "active" | "suspended" | "revoked" | "expired";
export type LicenseAction = "suspend" | "reinstate" | "revoke";
export interface PlanInput {
  name: string; description: string; durationDays?: number; updatesDays?: number;
  maxDevices?: number; features: string[]; enabled: boolean;
}
export interface LicensePlan extends Timestamps, PlanInput { id: number }
export interface LicenseTerms { expiresAt?: string; updatesUntil?: string; maxDevices?: number }
export interface License extends Timestamps, LicenseTerms {
  id: number; userId: number; login: string; planId: number; planName: string;
  status: LicenseStatus; features: string[]; activeDevices: number;
}
export interface LicenseDevice extends Timestamps {
  id: number; licenseId: number; label: string; platform: Platform; publicKey: string;
  revokedAt?: string; lastSeenAt: string;
}
export interface LicenseEvent extends Timestamps {
  id: number; licenseId: number; actorId?: number; action: string; detail: string;
}
export interface OK { ok: boolean }

export interface UserOption { id: number; login: string }
