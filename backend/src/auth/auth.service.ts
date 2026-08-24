import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Usuario } from '../users/entities/usuario.entity';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import {
  AuthenticatedUser,
  LoginResponse,
} from './interfaces/auth-response.interface';
import { JwtPayload } from './interfaces/jwt-payload.interface';

const BCRYPT_ROUNDS = 12;
const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d{2}\$/;

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(loginDto: LoginDto): Promise<LoginResponse> {
    const usuario = await this.usersService.findForAuthentication(
      loginDto.correo,
    );

    if (!usuario || !usuario.estado) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }

    const passwordValido = await this.verifyPassword(
      loginDto.password,
      usuario,
    );

    if (!passwordValido) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }

    const payload: JwtPayload = {
      sub: usuario.idUsuario,
      correo: usuario.correo,
      rol: usuario.rol,
    };
    const expiresIn = this.configService.getOrThrow<number>(
      'JWT_EXPIRES_IN_SECONDS',
    );

    return {
      accessToken: await this.jwtService.signAsync(payload),
      tokenType: 'Bearer',
      expiresIn,
      usuario: this.toAuthenticatedUser(usuario),
    };
  }

  async getProfile(payload: JwtPayload): Promise<AuthenticatedUser> {
    const usuario = await this.usersService.findActiveById(payload.sub);

    if (!usuario) {
      throw new UnauthorizedException('El usuario ya no está activo');
    }

    return this.toAuthenticatedUser(usuario);
  }

  private async verifyPassword(
    plainPassword: string,
    usuario: Usuario,
  ): Promise<boolean> {
    if (BCRYPT_HASH_PATTERN.test(usuario.password)) {
      return bcrypt.compare(plainPassword, usuario.password);
    }

    const isLegacyPasswordValid = plainPassword === usuario.password;

    if (isLegacyPasswordValid) {
      const passwordHash = await bcrypt.hash(plainPassword, BCRYPT_ROUNDS);
      await this.usersService.updatePasswordHash(
        usuario.idUsuario,
        passwordHash,
      );
    }

    return isLegacyPasswordValid;
  }

  private toAuthenticatedUser(usuario: Usuario): AuthenticatedUser {
    return {
      idUsuario: usuario.idUsuario,
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      correo: usuario.correo,
      rol: usuario.rol,
      estado: usuario.estado,
    };
  }
}
