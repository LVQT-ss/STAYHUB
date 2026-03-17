import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  Res,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import * as express from 'express';
import { AuthService, TokenPair } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { RegisterHostDto } from './dto/register-host.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import * as GoogleTypes from './strategies/google.strategy.js';
import * as PrismaTypes from '@prisma/client';

interface AuthenticatedRequest extends express.Request {
  user: PrismaTypes.User;
}

interface UserResponse {
  user: Omit<PrismaTypes.User, 'passwordHash'>;
  accessToken: string;
}

@Controller('auth')
export class AuthController {
  private readonly isProduction: boolean;

  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {
    this.isProduction =
      this.configService.get<string>('NODE_ENV') === 'production';
  }

  @Post('register')
  @Throttle({ default: { ttl: 60000, limit: 5 } })
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: express.Response,
  ): Promise<UserResponse> {
    const result = await this.authService.register(dto);
    this.setTokenCookies(res, result.tokens);

    return {
      user: result.user,
      accessToken: result.tokens.accessToken,
    };
  }

  @Post('register/host')
  @Throttle({ default: { ttl: 60000, limit: 5 } })
  async registerHost(
    @Body() dto: RegisterHostDto,
    @Res({ passthrough: true }) res: express.Response,
  ): Promise<UserResponse> {
    const result = await this.authService.registerHost(dto);
    this.setTokenCookies(res, result.tokens);

    return {
      user: result.user,
      accessToken: result.tokens.accessToken,
    };
  }

  @Post('login')
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: express.Response,
  ): Promise<UserResponse> {
    const result = await this.authService.login(dto);
    this.setTokenCookies(res, result.tokens);

    return {
      user: result.user,
      accessToken: result.tokens.accessToken,
    };
  }

  @Post('google')
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  @HttpCode(HttpStatus.OK)
  async googleLogin(
    @Body() googleUser: GoogleTypes.GoogleUser,
    @Res({ passthrough: true }) res: express.Response,
  ): Promise<UserResponse> {
    const result = await this.authService.googleLogin(googleUser);
    this.setTokenCookies(res, result.tokens);

    return {
      user: result.user,
      accessToken: result.tokens.accessToken,
    };
  }

  @Post('refresh')
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Body() dto: RefreshTokenDto,
    @Req() req: express.Request,
    @Res({ passthrough: true }) res: express.Response,
  ): Promise<{ accessToken: string }> {
    // Try to get refresh token from cookie first, then from body
    const token =
      (req.cookies?.['refresh_token'] as string | undefined) ??
      dto.refreshToken;

    const tokens = await this.authService.refreshToken(token);
    this.setTokenCookies(res, tokens);

    return { accessToken: tokens.accessToken };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async logout(
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: express.Response,
  ): Promise<{ message: string }> {
    await this.authService.logout(req.user.id);
    this.clearTokenCookies(res);

    return { message: 'Logged out successfully' };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMe(
    @Req() req: AuthenticatedRequest,
  ): Promise<Omit<PrismaTypes.User, 'passwordHash'>> {
    return this.authService.getMe(req.user.id);
  }

  private setTokenCookies(res: express.Response, tokens: TokenPair): void {
    res.cookie('access_token', tokens.accessToken, {
      httpOnly: true,
      secure: this.isProduction,
      sameSite: this.isProduction ? 'strict' : 'lax',
      maxAge: 15 * 60 * 1000, // 15 minutes
      path: '/',
    });

    res.cookie('refresh_token', tokens.refreshToken, {
      httpOnly: true,
      secure: this.isProduction,
      sameSite: this.isProduction ? 'strict' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/auth/refresh',
    });
  }

  private clearTokenCookies(res: express.Response): void {
    res.clearCookie('access_token', { path: '/' });
    res.clearCookie('refresh_token', { path: '/auth/refresh' });
  }
}
