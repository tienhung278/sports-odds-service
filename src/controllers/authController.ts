import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types/api';
import authService from '../services/authService';
import { AppError } from '../middleware/errorHandler';

class AuthController {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        throw new AppError('Email and password are required', 400);
      }

      if (password.length < 6) {
        throw new AppError('Password must be at least 6 characters long', 400);
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new AppError('Invalid email format', 400);
      }

      const result = await authService.register(email, password);

      res.status(201).json({
        success: true,
        data: result,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        throw new AppError('Email and password are required', 400);
      }

      const result = await authService.login(email, password);

      res.status(200).json({
        success: true,
        data: result,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  async me(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        throw new AppError('Not authenticated', 401);
      }

      const user = await authService.getUserById(userId);

      res.status(200).json({
        success: true,
        data: { user },
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }
}

export default new AuthController();
