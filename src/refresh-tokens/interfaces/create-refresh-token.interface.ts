export interface CreateRefreshTokenData {
  userId: number;
  deviceName?: string;
  userAgent?:  string;
  ipAddress?:  string;
  tokenHash: string;
  expiresAt: Date;
}