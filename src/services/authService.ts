import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User, UserResponse, JwtPayload } from '../types/auth';
import userRepository from '../database/repositories/userRepository';
import { AppError } from '../middleware/errorHandler';

class AuthService {
  private readonly SALT_ROUNDS = 10;
  private readonly JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
  private readonly JWT_EXPIRATION = '24h';

  async register(email: string, password: string): Promise<{ user: UserResponse; token: string }> {
    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      throw new AppError('Email already in use', 409);
    }

    const passwordHash = await bcrypt.hash(password, this.SALT_ROUNDS);
    const user = await userRepository.create(email, passwordHash);
    const token = this.generateToken(user);

    return {
      user: this.toUserResponse(user),
      token,
    };
  }

  async login(email: string, password: string): Promise<{ user: UserResponse; token: string }> {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    const token = this.generateToken(user);

    return {
      user: this.toUserResponse(user),
      token,
    };
  }

  async getUserById(userId: string): Promise<UserResponse> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return this.toUserResponse(user);
  }

  generateToken(user: User): string {
    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
    };

    return jwt.sign(payload, this.JWT_SECRET, { expiresIn: this.JWT_EXPIRATION });
  }

  verifyToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, this.JWT_SECRET) as JwtPayload;
    } catch (error) {
      throw new AppError('Invalid or expired token', 401);
    }
  }

  toUserResponse(user: User): UserResponse {
    return {
      id: user.id,
      email: user.email,
      created_at: user.created_at,
    };
  }
}

export default new AuthService();
