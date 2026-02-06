export type CarbLevel = 'low' | 'medium' | 'high';
export type SugarLevel = 'low' | 'medium' | 'high';

export interface FoodAnalysis {
  food_name: string;
  description: string;
  carbohydrate_amount: number;
  sugar_amount: number;
  carb_level: CarbLevel;
  sugar_level: SugarLevel;
}

export interface FoodRecord extends FoodAnalysis {
  id: string;
  image_url: string | null;
  created_at: string;
}

export interface DailyNutrition {
  totalCarbs: number;
  totalSugar: number;
  mealCount: number;
  carbDistribution: {
    low: number;
    medium: number;
    high: number;
  };
}
