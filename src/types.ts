import { UXRPlanResponse } from "./data/uxrModel";

export interface SavedPlan {
  id: string;
  projectName: string;
  createdAt: string;
  userStory: string;
  availableTime: string;
  context: string;
  squad: string;
  plan: UXRPlanResponse;
  customNotes?: string;
}

export type AppTab = "planner" | "explorer" | "history";
