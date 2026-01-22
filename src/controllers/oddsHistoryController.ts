import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types/api';
import oddsHistoryService from '../services/oddsHistoryService';

class OddsHistoryController {
  async getHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { gameId } = req.params;
      const { bookmaker_key, limit } = req.query;

      const history = await oddsHistoryService.getHistory(gameId, {
        bookmaker_key: bookmaker_key as string,
        limit: limit ? parseInt(limit as string) : 50,
      });

      res.status(200).json({
        success: true,
        data: history,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  async triggerIngestion(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await oddsHistoryService.saveOddsSnapshot();
      
      res.status(200).json({
        success: true,
        message: 'Odds snapshot job triggered successfully',
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }
}

export default new OddsHistoryController();
