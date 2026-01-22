import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types/api';
import favoritesService from '../services/favoritesService';
import { AppError } from '../middleware/errorHandler';

class FavoritesController {
  async getFavorites(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('Not authenticated', 401);
      }

      const favorites = await favoritesService.getUserFavorites(userId);

      res.status(200).json({
        success: true,
        data: favorites,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  async addFavorite(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('Not authenticated', 401);
      }

      const { game_id } = req.body;
      if (!game_id) {
        throw new AppError('game_id is required', 400);
      }

      await favoritesService.addFavorite(userId, game_id);

      res.status(201).json({
        success: true,
        message: 'Favorite added successfully',
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  async removeFavorite(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError('Not authenticated', 401);
      }

      const { gameId } = req.params;
      if (!gameId) {
        throw new AppError('gameId is required', 400);
      }

      await favoritesService.removeFavorite(userId, gameId);

      res.status(200).json({
        success: true,
        message: 'Favorite removed successfully',
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }
}

export default new FavoritesController();
