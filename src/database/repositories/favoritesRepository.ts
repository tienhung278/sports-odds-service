import { Knex } from 'knex';
import Database from '../connection';
import { UserFavorite, FavoriteWithGame } from '../../types/favorites';

class FavoritesRepository {
  private get db(): Knex {
    return Database.getConnection();
  }

  async findByUserId(userId: string): Promise<FavoriteWithGame[]> {
    const favorites = await this.db('user_favorites')
      .join('games', 'user_favorites.game_id', '=', 'games.id')
      .where({ 'user_favorites.user_id': userId })
      .select(
        'games.id as game_id',
        'games.home_team',
        'games.away_team',
        'games.sport_key',
        'games.commence_time',
        'user_favorites.created_at'
      );

    return favorites;
  }

  async add(userId: string, gameId: string): Promise<UserFavorite> {
    const [favorite] = await this.db('user_favorites')
      .insert({
        user_id: userId,
        game_id: gameId,
      })
      .onConflict(['user_id', 'game_id'])
      .merge() // Idempotent as requested
      .returning('*');
    
    return favorite;
  }

  async remove(userId: string, gameId: string): Promise<number> {
    return this.db('user_favorites')
      .where({ user_id: userId, game_id: gameId })
      .delete();
  }

  async exists(userId: string, gameId: string): Promise<boolean> {
    const favorite = await this.db('user_favorites')
      .where({ user_id: userId, game_id: gameId })
      .first();
    return !!favorite;
  }
}

export default new FavoritesRepository();
