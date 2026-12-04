"use client";

import * as React from "react";
import type { CurrentViewer, DevRolePreset } from "@/types";

type DevRoleContextValue = {
  preset: DevRolePreset;
  setPreset: (preset: DevRolePreset) => void;
  viewer: CurrentViewer;
  canSwitchRole: boolean;
};

const DevRoleContext = React.createContext<DevRoleContextValue | null>(null);

const STORAGE_KEY = "hrflow_dev_role";

const VALID_PRESETS: DevRolePreset[] = [
  "ADMIN",
  "HR_MANAGER",
  "DEPT_HEAD",
  "EMPLOYEE",
];

function getPresetForViewer(viewer: CurrentViewer | null | undefined): DevRolePreset {
  if (!viewer) return "ADMIN";
  if (viewer.role === "ADMIN") return "ADMIN";
  if (viewer.role === "HR_MANAGER") return "HR_MANAGER";
  return viewer.headedIds.length > 0 ? "DEPT_HEAD" : "EMPLOYEE";
}

export function DevRoleProvider({
  presets,
  sessionViewer = null,
  children,
}: {
  presets: Record<DevRolePreset, CurrentViewer>;
  sessionViewer?: CurrentViewer | null;
  children: React.ReactNode;
}) {
  const basePreset = getPresetForViewer(sessionViewer);
  const canSwitchRole =
    !sessionViewer ||
    sessionViewer.role === "ADMIN" ||
    sessionViewer.role === "HR_MANAGER";

  const [preset, setPresetState] = React.useState<DevRolePreset>(basePreset);

  React.useEffect(() => {
    if (!canSwitchRole) {
      setPresetState(basePreset);
      return;
    }
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as DevRolePreset | null;
      if (saved && VALID_PRESETS.includes(saved)) {
        setPresetState(saved);
      } else {
        setPresetState(basePreset);
      }
    } catch {
      setPresetState(basePreset);
    }
  }, [basePreset, canSwitchRole]);

  const setPreset = React.useCallback(
    (next: DevRolePreset) => {
      if (!canSwitchRole) return;
      setPresetState(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage access errors
      }
    },
    [canSwitchRole],
  );

  const viewer =
    sessionViewer && (!canSwitchRole || preset === basePreset)
      ? sessionViewer
      : presets[preset];

  const value = React.useMemo(
    () => ({ preset, setPreset, viewer, canSwitchRole }),
    [preset, setPreset, viewer, canSwitchRole],
  );

  return (
    <DevRoleContext.Provider value={value}>{children}</DevRoleContext.Provider>
  );
}

export function useDevRole(): DevRoleContextValue {
  const ctx = React.useContext(DevRoleContext);
  if (!ctx) {
    throw new Error("useDevRole must be used inside DevRoleProvider");
  }
  return ctx;
}
