import type { Genre, Project, ProjectType } from "@/lib/types";

export const PROJECTS_STORAGE_KEY = "plotcore-projects";
export const PROJECT_DRAFT_STORAGE_KEY = "plotcore-project-draft";

export type ProjectDraft = {
  title: string;
  description: string;
  genre: Genre;
  type: ProjectType;
  audience: string;
  duration: string;
};

export function readProjects(): Project[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(PROJECTS_STORAGE_KEY) ?? "[]") as Project[];
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function saveProject(project: Project) {
  const projects = readProjects();
  window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify([project, ...projects]));
}

export function readProjectDraft(): ProjectDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const value = JSON.parse(window.sessionStorage.getItem(PROJECT_DRAFT_STORAGE_KEY) ?? "null") as ProjectDraft | null;
    return value?.title ? value : null;
  } catch {
    return null;
  }
}

export function saveProjectDraft(draft: ProjectDraft) {
  window.sessionStorage.setItem(PROJECT_DRAFT_STORAGE_KEY, JSON.stringify(draft));
}

export function clearProjectDraft() {
  window.sessionStorage.removeItem(PROJECT_DRAFT_STORAGE_KEY);
}

export function updateProjectProgress(
  id: string,
  step: keyof import("@/lib/types").WorkflowProgress
) {
  const projects = readProjects();
  const idx = projects.findIndex((p) => p.id === id);
  if (idx === -1) return;
  projects[idx] = {
    ...projects[idx],
    progress: { ...projects[idx].progress, [step]: true },
    updatedAt: new Date(),
  };
  window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
}

/** Convenience: mark a workflow step as done on every user-created project. */
export function markActiveProjectStep(step: keyof import("@/lib/types").WorkflowProgress) {
  const projects = readProjects();
  if (!projects.length) return;
  const updated = projects.map((p) => ({
    ...p,
    progress: { ...p.progress, [step]: true },
    updatedAt: new Date(),
  }));
  window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(updated));
}
