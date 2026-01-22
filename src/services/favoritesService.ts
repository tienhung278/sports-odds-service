import { FavoriteWithGame } from '../types/favorites';
import favoritesRepository from '../database/repositories/favoritesRepository';

class FavoritesService {
  async getUserFavorites(userId: string): Promise<FavoriteWithGame[]> {
    return favoritesRepository.findByUserId(userId);
  }

  async addFavorite(userId: string, gameId: string): Promise<void> {
    await favoritesRepository.add(userId, gameId);
  }

  async removeFavorite(userId: string, gameId: string): Promise<void> {
    await favoritesRepository.remove(userId, gameId);
  }
}

export default new FavoritesService();
