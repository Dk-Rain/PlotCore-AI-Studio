export type ProjectStatus = "completed" | "in-progress" | "planning" | "archived";
export type ProjectType = "short-animation" | "cartoon" | "youtube-story" | "educational" | "movie";
export type Genre = "adventure" | "comedy" | "drama" | "horror" | "sci-fi" | "fantasy" | "romance" | "thriller";

export interface Project {
  id: string;
  title: string;
  description?: string;
  type: ProjectType;
  genre: Genre;
  status: ProjectStatus;
  thumbnail?: string;
  scenes: number;
  duration: number; // minutes
  updatedAt: Date;
  createdAt: Date;
  characters: Character[];
  progress: WorkflowProgress;
}

export interface WorkflowProgress {
  characters: boolean;
  voices: boolean;
  worlds: boolean;
  script: boolean;
  scenes: boolean;
  review: boolean;
  generate: boolean;
}

export interface Character {
  id: string;
  name: string;
  age: number;
  gender: "male" | "female" | "other";
  personality: string;
  role: "hero" | "villain" | "supporting" | "narrator" | "teacher" | "other";
  appearance: string;
  clothing: string;
  emotionalStyle: string;
  specialAbilities?: string;
  relationships?: string;
  imageUrl?: string;
  voiceId?: string;
  consistencyId?: string;
}

export interface Voice {
  id: string;
  characterId: string;
  type: "ai-generated" | "uploaded" | "recorded" | "cloned" | "transformed";
  gender?: string;
  age?: string;
  style?: string;
  transform?: VoiceTransform;
  audioUrl?: string;
}

export type VoiceTransform = "male-to-female" | "adult-to-child" | "young-to-elderly" | "heroic" | "scary" | "robotic" | "none";

export interface World {
  id: string;
  name: string;
  type: string;
  timeOfDay: "dawn" | "day" | "dusk" | "night";
  weather: string;
  lighting: string;
  cameraStyle: string;
  mood: string;
  backgroundSounds?: string;
  imageUrl?: string;
}

export interface Scene {
  id: string;
  projectId: string;
  number: number;
  title: string;
  characters: string[];
  dialogue: string;
  actions: string;
  cameraAngle: string;
  expressions: string;
  environmentId: string;
  soundEffects: string;
  backgroundMusic: string;
  duration: number; // seconds
  thumbnail?: string;
  status: "planned" | "generated" | "reviewed";
}

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  section?: string;
}
