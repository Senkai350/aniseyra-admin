import { json, request } from "./client";
import type { Release, ReleaseInput, Build, BuildInput, OK } from "@/types/api";
export const releasesApi = {
  list: (limit = 50, offset = 0) => json<Release[]>("/releases?all=true&limit=" + limit + "&offset=" + offset),
  get: (id: number) => json<Release>("/releases/" + id),
  create: (body: ReleaseInput) => json<Release>("/releases", "POST", body),
  update: (id: number, body: ReleaseInput) => json<Release>("/releases/" + id, "PUT", body),
  publish: (id: number) => json<Release>("/releases/" + id + "/publish", "POST"),
  remove: (id: number) => json<OK>("/releases/" + id, "DELETE"),
  removeBuild: (id: number) => json<OK>("/builds/" + id, "DELETE"),
  async upload(id: number, file: File, data: BuildInput): Promise<Build> {
    const q = new URLSearchParams({ platform: data.platform, architecture: data.architecture, kind: data.kind, fileName: data.fileName });
    const headers = new Headers({ "Content-Type": "application/octet-stream", Accept: "application/json" });
    if (data.signature.trim()) headers.set("X-Update-Signature", data.signature.trim());
    const res = await request("/api/v1/releases/" + id + "/builds?" + q, { method: "POST", headers, body: file });
    return await res.json() as Build;
  },
};
