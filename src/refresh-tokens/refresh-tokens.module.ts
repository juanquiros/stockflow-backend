import { Module } from '@nestjs/common';
import { RefreshTokensService } from './services/refresh-tokens.service';
import { RefreshTokensRepository } from './repositories/refresh-tokens.repository';

@Module({
  providers: [
    RefreshTokensService,
    RefreshTokensRepository,
  ],
  exports: [
    RefreshTokensService,
  ],
})
export class RefreshTokensModule {}
