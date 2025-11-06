import * as jwt from 'jsonwebtoken';

export interface JWTPayload {
  user_id: number;
  username: string;
  user_type: string;
}

const JWT_SECRET: string = process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_in_production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

export const generateToken = (payload: JWTPayload): string => {
  // @ts-ignore - Type compatibility issue with jsonwebtoken version
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

export const verifyToken = (token: string): JWTPayload => {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};
