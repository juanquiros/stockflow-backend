import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateRefreshTokenData } from '../interfaces/create-refresh-token.interface';


@Injectable()
export class RefreshTokensRepository {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  create(data: CreateRefreshTokenData) {
    return this.prisma.refreshToken.create({ data: {
        userId: data.userId,
        deviceName: data.deviceName,
        userAgent:  data.userAgent,
        ipAddress:  data.ipAddress,
        tokenHash: data.tokenHash,
        expiresAt: data.expiresAt,
      },
    });
  }
}