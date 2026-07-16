import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  supabaseId: string;
  email: string;
  age?: number;
  height?: number;
  baselineWeight?: number; // in kg
  baselineBodyFat?: number; // in percentage
  targetWeight?: number; // in kg
  targetBodyFat?: number; // in percentage
  injuries: string[];
  bloodGroup?: string;
  targetPhysiqueArchetypeId: string; // e.g. 'lean-athletic'
  journeyStartDate?: string;
  breakfastTimeRange?: string;
  lunchTimeRange?: string;
  workoutTimeRange?: string;
  dinnerTimeRange?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    supabaseId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    age: {
      type: Number,
      default: 25,
    },
    height: {
      type: Number,
      default: 175,
    },
    baselineWeight: {
      type: Number,
      default: null,
    },
    baselineBodyFat: {
      type: Number,
      default: null,
    },
    targetWeight: {
      type: Number,
      default: 70,
    },
    targetBodyFat: {
      type: Number,
      default: 12,
    },
    injuries: {
      type: [String],
      default: [],
    },
    bloodGroup: {
      type: String,
      default: null,
    },
    targetPhysiqueArchetypeId: {
      type: String,
      required: true,
      default: 'lean-athletic',
    },
    journeyStartDate: {
      type: String,
      default: null,
    },
    breakfastTimeRange: {
      type: String,
      default: '08:00 - 09:00',
    },
    lunchTimeRange: {
      type: String,
      default: '13:00 - 14:00',
    },
    workoutTimeRange: {
      type: String,
      default: '18:00 - 19:00',
    },
    dinnerTimeRange: {
      type: String,
      default: '20:30 - 21:30',
    },
  },
  {
    timestamps: true,
  }
);

export const User = model<IUser>('User', UserSchema);
