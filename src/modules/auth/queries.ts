import { DEV_ROLE_VIEWERS } from "@/lib/mock/data";
import type { CurrentViewer, DevRolePreset } from "@/types";

export async function getDevRolePresets(): Promise<
  Record<DevRolePreset, CurrentViewer>
> {
  return DEV_ROLE_VIEWERS;
}

export async function getCurrentViewer(
  preset: DevRolePreset = "ADMIN",
): Promise<CurrentViewer> {
  return DEV_ROLE_VIEWERS[preset];
}
