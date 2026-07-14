import { Schema, model, Document } from 'mongoose';

export interface IMacros {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface ICorrectionFlags {
  brushed_with_ghee: boolean;
  restaurant_oily: boolean;
  large_portion: boolean;
  extra_protein: boolean;
  [key: string]: boolean;
}

export interface IMeal {
  _id?: any;
  mealName: string;
  imageUrl?: string;
  estimatedMacros: IMacros;
  userOverriddenMacros?: IMacros;
  correctionFlags: ICorrectionFlags;
  corrected: boolean;
  loggedAt: Date;
}

export interface IDailyLog extends Document {
  userId: string; // Supabase user ID
  date: string;   // YYYY-MM-DD format for fast querying
  meals: IMeal[];
  totalMacrosLogged: IMacros;
  createdAt: Date;
  updatedAt: Date;
}

const MacrosSchema = new Schema<IMacros>({
  calories: { type: Number, required: true },
  protein: { type: Number, required: true },
  carbs: { type: Number, required: true },
  fats: { type: Number, required: true },
});

const CorrectionFlagsSchema = new Schema<ICorrectionFlags>({
  brushed_with_ghee: { type: Boolean, default: false },
  restaurant_oily: { type: Boolean, default: false },
  large_portion: { type: Boolean, default: false },
  extra_protein: { type: Boolean, default: false },
});

const MealSchema = new Schema<IMeal>({
  mealName: { type: String, required: true },
  imageUrl: { type: String, default: '' },
  estimatedMacros: { type: MacrosSchema, required: true },
  userOverriddenMacros: { type: MacrosSchema, default: null },
  correctionFlags: { type: CorrectionFlagsSchema, required: true },
  corrected: { type: Boolean, default: false },
  loggedAt: { type: Date, default: Date.now },
});

const DailyLogSchema = new Schema<IDailyLog>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
      index: true,
    },
    meals: {
      type: [MealSchema],
      default: [],
    },
    totalMacrosLogged: {
      type: MacrosSchema,
      default: () => ({ calories: 0, protein: 0, carbs: 0, fats: 0 }),
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save hook to automatically aggregate total logged macros for the day
DailyLogSchema.pre('save', function (next) {
  const aggregated = { calories: 0, protein: 0, carbs: 0, fats: 0 };
  for (const meal of this.meals) {
    const macros = meal.corrected && meal.userOverriddenMacros ? meal.userOverriddenMacros : meal.estimatedMacros;
    aggregated.calories += macros.calories;
    aggregated.protein += macros.protein;
    aggregated.carbs += macros.carbs;
    aggregated.fats += macros.fats;
  }
  this.totalMacrosLogged = aggregated;
  next();
});

export const DailyLog = model<IDailyLog>('DailyLog', DailyLogSchema);
