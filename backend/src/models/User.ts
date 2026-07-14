import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  supabaseId: string;
  email: string;
  baselineWeight?: number; // in kg
  baselineBodyFat?: number; // in percentage
  injuries: string[];
  bloodGroup?: string;
  targetPhysiqueArchetypeId: string; // Hardcoded archetype identifier (e.g. 'lean-athletic', 'hypertrophy-focus')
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
    baselineWeight: {
      type: Number,
      default: null,
    },
    baselineBodyFat: {
      type: Number,
      default: null,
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
  },
  {
    timestamps: true,
  }
);

export const User = model<IUser>('User', UserSchema);
