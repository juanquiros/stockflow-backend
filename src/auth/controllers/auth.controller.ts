import { Controller, Post, Body,Headers,Ip } from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { LoginDto } from '../dto/login.dto';

@Controller('auth')
export class AuthController {

    constructor(private readonly authService: AuthService) {}

    @Post('login')
    login(
        @Body() dto: LoginDto,
        @Headers('user-agent') userAgent: string | undefined,
        @Headers('x-device-name') deviceName: string | undefined,
        @Ip() ipAddress: string,
        ) {
            return this.authService.login(dto,{
                deviceName,
                ipAddress,
                userAgent
            });
        }

}
