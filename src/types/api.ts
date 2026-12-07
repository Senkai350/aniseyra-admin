export interface Timestamps { createdAt: string; updatedAt: string }
export interface User extends Timestamps {
  id: number; login: string; roles: string[]; permissions: string[];
}
export interface Role extends Timestamps { id: number; name: string; permissions: string[] }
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
export interface License extends Timestamps {
  id: number; userId: number; login: string; externalId: string; planId: string; enabled: boolean;
}
export type LicenseAction = "disable" | "enable" | "suspend" | "reinstate" | "revoke";
export interface OK { ok: boolean }
