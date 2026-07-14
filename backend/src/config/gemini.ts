import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY || '';

if (!apiKey) {
  console.warn('Warning: GEMINI_API_KEY environment variable is not defined.');
}

export const ai = new GoogleGenAI({ apiKey });
export const GEMINI_MODEL = 'gemini-3.5-flash'; // Optimized for fast vision/multimodal response times
