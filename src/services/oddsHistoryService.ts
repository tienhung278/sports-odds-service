import cron from 'node-cron';
import logger from '../utils/logger';
import oddsHistoryRepository from '../database/repositories/oddsHistoryRepository';
import Database from '../database/connection';
import { OddsHistory, OddsHistoryQuery } from '../types/oddsHistory';

class OddsHistoryService {
  private cronJob: cron.ScheduledTask | null = null;

  async getHistory(gameId: string, query: OddsHistoryQuery): Promise<OddsHistory[]> {
    return oddsHistoryRepository.findByGameId(gameId, query);
  }

  async saveOddsSnapshot(): Promise<void> {
    const db = Database.getConnection();
    try {
      const currentOdds = await db('odds').select('*');
      
      if (currentOdds.length === 0) {
        logger.info('No current odds found to snapshot');
        return;
      }

      const snapshots: Partial<OddsHistory>[] = currentOdds.map(odds => ({
        game_id: odds.game_id,
        bookmaker_key: odds.bookmaker_key,
        outcome_name: odds.outcome_name,
        outcome_price: odds.outcome_price,
        snapshot_time: new Date(),
      }));

      await oddsHistoryRepository.bulkInsert(snapshots);
      logger.info(`Successfully saved ${snapshots.length} odds snapshots`);
    } catch (error: any) {
      logger.error('Error saving odds snapshot', { error: error.message });
      throw error;
    }
  }

  initCronJob(): void {
    // Run every 10 minutes
    this.cronJob = cron.schedule('*/10 * * * *', async () => {
      logger.info('Starting scheduled odds history snapshot');
      try {
        await this.saveOddsSnapshot();
      } catch (error) {
        logger.error('Scheduled odds snapshot failed', { error });
      }
    });
    logger.info('Odds history cron job initialized (every 10 minutes)');
  }

  stopCronJob(): void {
    if (this.cronJob) {
      this.cronJob.stop();
      logger.info('Odds history cron job stopped');
    }
  }
}

export default new OddsHistoryService();
