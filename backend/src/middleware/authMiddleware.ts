import { Request, Response, NextFunction } from 'express';
import { supabase } from '../config/supabaseClient';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email?: string;
    [key: string]: any;
  };
}

export const requireAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Unauthorized: Missing or invalid credentials' });
      return;
    }

    const token = authHeader.split(' ')[1];

    // Development Bypassing: Allow mock credentials during local prototyping
    const supabaseUrl = process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL || '';
    const isPlaceholderUrl = !supabaseUrl || supabaseUrl.includes('your-project-id') || supabaseUrl.includes('placeholder');
    const isMockToken = token === 'mock-supabase-jwt-token-val';

    if (isMockToken || isPlaceholderUrl) {
      req.user = {
        id: 'mock-dev-user-12345',
        email: 'developer@antigravityfit.local',
      };
      next();
      return;
    }

    try {
      const { data: { user }, error } = await supabase.auth.getUser(token);

      if (error || !user) {
        if (process.env.NODE_ENV === 'development') {
          req.user = {
            id: 'mock-dev-user-12345',
            email: 'developer@antigravityfit.local',
          };
          next();
          return;
        }
        res.status(401).json({ error: 'Unauthorized: Session invalid or expired' });
        return;
      }

      req.user = {
        id: user.id,
        email: user.email,
      };

      next();
    } catch (err) {
      if (process.env.NODE_ENV === 'development') {
        req.user = {
          id: 'mock-dev-user-12345',
          email: 'developer@antigravityfit.local',
        };
        next();
        return;
      }
      throw err;
    }
  } catch (error) {
    console.error('Authentication middleware error:', error);
    res.status(500).json({ error: 'Internal Server Error during verification' });
  }
};
