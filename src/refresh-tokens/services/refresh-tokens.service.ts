import { Injectable } from '@nestjs/common';
import { RefreshTokensRepository } from '../repositories/refresh-tokens.repository'
import { CreateRefreshTokenData } from '../interfaces/create-refresh-token.interface';

@Injectable()
export class RefreshTokensService {
  constructor(
    private readonly refreshTokensRepository: RefreshTokensRepository,
  ) {}

  async create(data: CreateRefreshTokenData){
    return this.refreshTokensRepository.create(data);
  }
}