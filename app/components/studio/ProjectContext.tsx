"use client";

import { createContext, useContext, useReducer, type ReactNode } from "react";
import type { ServiceId } from "../../lib/studio";

const ProjectContext = createContext<{
  selected: ServiceId;
  selectionRevision: number;
  select: (value: ServiceId) => void;
} | null>(null);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [selection, select] = useReducer(
    (state: { selected: ServiceId; selectionRevision: number }, value: ServiceId) =>
      state.selected === value
        ? state
        : { selected: value, selectionRevision: state.selectionRevision + 1 },
    { selected: "product", selectionRevision: 0 },
  );
  return (
    <ProjectContext.Provider value={{ ...selection, select }}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) throw new Error("Project components require ProjectProvider");
  return context;
}
