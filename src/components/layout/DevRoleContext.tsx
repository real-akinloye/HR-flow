"use client";

import * as React from "react";
import type { CurrentViewer, DevRolePreset } from "@/types";

type DevRoleContextValue = {
  preset: DevRolePreset;
  setPreset: (preset: DevRolePreset) => void;
  viewer: CurrentViewer;
};

const DevRoleContext = React.createContext<DevRoleContextValue | null>(null);

const STORAGE_KEY = "hrflow_dev_role";

const VALID_PRESETS: DevRolePreset[] = [
  "ADMIN",
  "HR_MANAGER",
  "DEPT_HEAD",
  "EMPLOYEE",
];

export function DevRoleProvider({
  presets,
  children,
}: {
  presets: Record<DevRolePreset, CurrentViewer>;
  children: React.ReactNode;
}) {
  const [preset, setPresetState] = React.useState<DevRolePreset>("ADMIN");

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as DevRolePreset | null;
      if (saved && VALID_PRESETS.includes(saved)) {
        setPresetState(saved);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setPreset = React.useCallback((next: DevRolePreset) => {
    setPresetState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const viewer = presets[preset];

  const value = React.useMemo(
    () => ({ preset, setPreset, viewer }),
    [preset, setPreset, viewer],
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
