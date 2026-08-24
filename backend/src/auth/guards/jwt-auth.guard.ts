import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RolUsuario } from '../../users/entities/usuario.entity';
import { JwtPayload } from '../interfaces/jwt-payload.interface';

interface AuthenticatedRequest {
  headers: { authorization?: string };
  user?: JwtPayload;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractToken(request.headers.authorization);

    if (!token) {
      throw new UnauthorizedException('Token de acceso no proporcionado');
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);

      if (!this.isValidPayload(payload)) {
        throw new Error('Payload inválido');
      }

      request.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('Token de acceso inválido o expirado');
    }
  }

  private extractToken(authorization?: string): string | undefined {
    const [type, token] = authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }

  private isValidPayload(payload: JwtPayload): boolean {
    return (
      Number.isInteger(payload.sub) &&
      payload.sub > 0 &&
      typeof payload.correo === 'string' &&
      Object.values(RolUsuario).includes(payload.rol)
    );
  }
}
