import { Knex } from 'knex';
import Database from '../connection';
import { OddsHistory, OddsHistoryQuery } from '../../types/oddsHistory';

class OddsHistoryRepository {
  private get db(): Knex {
    return Database.getConnection();
  }

  async findByGameId(
    gameId: string,
    options: OddsHistoryQuery = {}
  ): Promise<OddsHistory[]> {
    const { bookmaker_key, limit = 50 } = options;

    const query = this.db('odds_history')
      .where({ game_id: gameId })
      .orderBy('snapshot_time', 'DESC')
      .limit(limit);

    if (bookmaker_key) {
      query.where({ bookmaker_key });
    }

    return query;
  }

  async bulkInsert(records: Partial<OddsHistory>[]): Promise<void> {
    if (records.length === 0) return;
    
    // Knex batch insert for performance
    await this.db.batchInsert('odds_history', records, 100);
  }

  async insert(record: Partial<OddsHistory>): Promise<OddsHistory> {
    const [inserted] = await this.db('odds_history').insert(record).returning('*');
    return inserted;
  }
}

export default new OddsHistoryRepository();
