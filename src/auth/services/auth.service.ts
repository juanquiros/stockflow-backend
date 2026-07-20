import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

import { UsersService } from '../../users/services/users.service';
import { LoginDto } from '../dto/login.dto';
import { JwtPayload } from '../interfaces/jwt-payload.interface';
import { RefreshTokensService } from 'src/refresh-tokens/services/refresh-tokens.service';
import { SessionContext } from '../interfaces/session-context.interface';
import ms, { StringValue } from 'ms';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly refreshTokenService: RefreshTokensService,
  ) {}
  private getRefreshTokenExpirationDate(): Date {
    const expiresIn =
      this.configService.getOrThrow<StringValue>(
        'jwt.refresh.expiresIn',
      );

    const durationInMilliseconds = ms(expiresIn);

    return new Date(Date.now() + durationInMilliseconds);
  }
  async login(dto: LoginDto, sessionContex:SessionContext) {
    const user = await this.usersService.findByEmailForAuth(dto.email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.password,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
    };

    const accessToken = await this.generateAccessToken(payload);
    const refreshToken = await this.generateRefreshToken(payload);


    
    const refreshTokenHash = await bcrypt.hash(refreshToken,10);
    const expiresAt = this.getRefreshTokenExpirationDate();

    await this.refreshTokenService.create({
      userId:user.id,
      tokenHash:refreshTokenHash,
      expiresAt,
      deviceName:sessionContex.deviceName,
      ipAddress:sessionContex.ipAddress,
      
    });




    return {
      accessToken,
      refreshToken,
    };
  }

  private async generateAccessToken(payload: JwtPayload): Promise<string> {
    return this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>(
        'jwt.access.secret',
      ),
      expiresIn: this.configService.getOrThrow(
        'jwt.access.expiresIn',
      ),
    });
  }

  private async generateRefreshToken(payload: JwtPayload): Promise<string> {
    return this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>(
        'jwt.refresh.secret',
      ),
      expiresIn: this.configService.getOrThrow(
        'jwt.refresh.expiresIn',
      ),
    });
  }
}