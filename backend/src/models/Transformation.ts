import { Schema, model, Document } from 'mongoose';

export interface IMilestone {
  week: number;
  weightTarget: number;
  focusArea: string;
}

export interface ITransformation extends Document {
  userId: string; // Supabase user ID
  originalImageUrl?: string;
  targetPhysiqueArchetypeId: string;
  currentWeight: number;
  targetWeight: number;
  estimatedWeeks: number;
  dailyMacroTargets: {
    calories: number;
    protein: number; // grams
    carbs: number;   // grams
    fats: number;    // grams
  };
  milestones: IMilestone[];
  createdAt: Date;
  updatedAt: Date;
}

const MilestoneSchema = new Schema<IMilestone>({
  week: { type: Number, required: true },
  weightTarget: { type: Number, required: true },
  focusArea: { type: String, required: true },
});

const TransformationSchema = new Schema<ITransformation>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    originalImageUrl: {
      type: String,
      default: '',
    },
    targetPhysiqueArchetypeId: {
      type: String,
      required: true,
    },
    currentWeight: {
      type: Number,
      required: true,
    },
    targetWeight: {
      type: Number,
      required: true,
    },
    estimatedWeeks: {
      type: Number,
      required: true,
    },
    dailyMacroTargets: {
      calories: { type: Number, required: true },
      protein: { type: Number, required: true },
      carbs: { type: Number, required: true },
      fats: { type: Number, required: true },
    },
    milestones: {
      type: [MilestoneSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const Transformation = model<ITransformation>('Transformation', TransformationSchema);
