import apiClient from "./apiClient";

export interface UserProfile {
  skinType: "OILY" | "DRY" | "COMBINATION" | "SENSITIVE" | "NORMAL";
  age: number;
  skinCondition: string;
  concerns: string[];
  currentProducts: string[];
  goals: string[];
  budget?: string;
  climate?: string;
}

export interface WeeklyPlanRecommendation {
  weekNumber: number;
  focus: string;
  morningRoutine: RoutineStep[];
  eveningRoutine: RoutineStep[];
  productRecommendations: ProductRecommendation[];
  tips: string[];
  warnings: string[];
  expectedResults: string;
}

export interface RoutineStep {
  step: number;
  product: string;
  instructions: string;
  duration?: string;
}

export interface ProductRecommendation {
  name: string;
  type: string;
  why: string;
  alternatives?: string[];
  price?: string;
}

export const recommendationService = {
  // Preserved backend integration; the standalone demo uses local templates.
  generateWeeklyPlan: async (
    userProfile: UserProfile,
  ): Promise<WeeklyPlanRecommendation[]> => {
    const response = await apiClient.post(
      "/recommendations/generate-plan",
      userProfile,
    );
    return response.data;
  },

  // Get AI-powered skincare advice
  getAIAdvice: async (
    userProfile: UserProfile,
    question: string,
  ): Promise<string> => {
    const response = await apiClient.post("/recommendations/ai-advice", {
      userProfile,
      question,
    });
    return response.data.advice;
  },
};
