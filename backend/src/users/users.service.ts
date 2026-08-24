import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { ILike, Repository } from 'typeorm';
import { hasPostgresErrorCode } from '../common/database/postgres-error.util';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserQueryDto } from './dto/user-query.dto';
import { RolUsuario, Usuario } from './entities/usuario.entity';
import { UserList } from './interfaces/user-list.interface';

const BCRYPT_ROUNDS = 12;

export interface SeedAdminInput {
  nombres: string;
  apellidos: string | null;
  correo: string;
  password: string;
}

export interface SeedAdminResult {
  idUsuario: number;
  correo: string;
  created: boolean;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,
  ) {}

  findForAuthentication(correo: string): Promise<Usuario | null> {
    return this.usuariosRepository
      .createQueryBuilder('usuario')
      .addSelect('usuario.password')
      .where('LOWER(usuario.correo) = LOWER(:correo)', { correo })
      .getOne();
  }

  findActiveById(idUsuario: number): Promise<Usuario | null> {
    return this.usuariosRepository.findOneBy({ idUsuario, estado: true });
  }

  async updatePasswordHash(
    idUsuario: number,
    passwordHash: string,
  ): Promise<void> {
    await this.usuariosRepository.update(idUsuario, { password: passwordHash });
  }

  async create(createUserDto: CreateUserDto): Promise<Usuario> {
    await this.ensureUniqueEmail(createUserDto.correo);
    this.validatePasswordBytes(createUserDto.password);
    const passwordHash = await bcrypt.hash(
      createUserDto.password,
      BCRYPT_ROUNDS,
    );
    const usuario = this.usuariosRepository.create({
      nombres: createUserDto.nombres,
      apellidos: createUserDto.apellidos || null,
      correo: createUserDto.correo,
      password: passwordHash,
      rol: createUserDto.rol,
      estado: true,
    });

    try {
      const savedUser = await this.usuariosRepository.save(usuario);
      return this.findOne(savedUser.idUsuario);
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  async findAll(query: UserQueryDto): Promise<UserList> {
    const builder = this.usuariosRepository
      .createQueryBuilder('usuario')
      .where('usuario.rol IN (:...roles)', {
        roles: [RolUsuario.ALMACEN, RolUsuario.VENTAS],
      })
      .orderBy('usuario.nombres', 'ASC')
      .addOrderBy('usuario.apellidos', 'ASC')
      .addOrderBy('usuario.idUsuario', 'ASC')
      .skip((query.pagina - 1) * query.limite)
      .take(query.limite);

    if (query.buscar) {
      builder.andWhere(
        `(usuario.nombres ILIKE :buscar
          OR usuario.apellidos ILIKE :buscar
          OR usuario.correo ILIKE :buscar)`,
        { buscar: `%${query.buscar}%` },
      );
    }
    if (query.rol !== undefined) {
      builder.andWhere('usuario.rol = :rol', { rol: query.rol });
    }
    if (query.estado !== undefined) {
      builder.andWhere('usuario.estado = :estado', { estado: query.estado });
    }

    const [items, total] = await builder.getManyAndCount();
    return {
      items,
      total,
      pagina: query.pagina,
      limite: query.limite,
      totalPaginas: Math.ceil(total / query.limite),
    };
  }

  async findOne(idUsuario: number): Promise<Usuario> {
    const usuario = await this.usuariosRepository.findOneBy({ idUsuario });
    if (!usuario) {
      throw new NotFoundException(
        `No se encontró el usuario con ID ${idUsuario}`,
      );
    }
    this.ensureManageableRole(usuario);
    return usuario;
  }

  async update(
    idUsuario: number,
    updateUserDto: UpdateUserDto,
  ): Promise<Usuario> {
    if (Object.values(updateUserDto).every((value) => value === undefined)) {
      throw new BadRequestException(
        'Debe proporcionar al menos un campo para actualizar',
      );
    }
    const usuario = await this.findOne(idUsuario);

    if (updateUserDto.correo !== undefined) {
      await this.ensureUniqueEmail(updateUserDto.correo, idUsuario);
      usuario.correo = updateUserDto.correo;
    }
    if (updateUserDto.nombres !== undefined) {
      usuario.nombres = updateUserDto.nombres;
    }
    if (updateUserDto.apellidos !== undefined) {
      usuario.apellidos = updateUserDto.apellidos || null;
    }
    if (updateUserDto.rol !== undefined) {
      usuario.rol = updateUserDto.rol;
    }

    try {
      await this.usuariosRepository.save(usuario);
      return this.findOne(idUsuario);
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  async resetPassword(idUsuario: number, password: string): Promise<void> {
    await this.findOne(idUsuario);
    this.validatePasswordBytes(password);
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    await this.usuariosRepository.update(idUsuario, { password: passwordHash });
  }

  async deactivate(idUsuario: number): Promise<void> {
    const usuario = await this.findOne(idUsuario);
    if (usuario.estado) {
      usuario.estado = false;
      await this.usuariosRepository.save(usuario);
    }
  }

  async reactivate(idUsuario: number): Promise<Usuario> {
    const usuario = await this.findOne(idUsuario);
    if (!usuario.estado) {
      usuario.estado = true;
      await this.usuariosRepository.save(usuario);
    }
    return this.findOne(idUsuario);
  }

  async seedAdministrator(input: SeedAdminInput): Promise<SeedAdminResult> {
    const correo = input.correo.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    const existingUser = await this.usuariosRepository.findOne({
      where: { correo: ILike(correo) },
    });
    const created = !existingUser;
    const usuario = existingUser ?? this.usuariosRepository.create();

    this.usuariosRepository.merge(usuario, {
      nombres: input.nombres.trim(),
      apellidos: input.apellidos?.trim() || null,
      correo,
      password: passwordHash,
      rol: RolUsuario.ADMINISTRADOR,
      estado: true,
    });

    const savedUser = await this.usuariosRepository.save(usuario);

    return {
      idUsuario: savedUser.idUsuario,
      correo: savedUser.correo,
      created,
    };
  }

  private async ensureUniqueEmail(
    correo: string,
    excludedId?: number,
  ): Promise<void> {
    const query = this.usuariosRepository
      .createQueryBuilder('usuario')
      .where('LOWER(usuario.correo) = LOWER(:correo)', { correo });

    if (excludedId !== undefined) {
      query.andWhere('usuario.id_usuario <> :excludedId', { excludedId });
    }
    if (await query.getExists()) {
      throw new ConflictException('Ya existe un usuario con ese correo');
    }
  }

  private ensureManageableRole(usuario: Usuario): void {
    if (usuario.rol === RolUsuario.ADMINISTRADOR) {
      throw new ForbiddenException(
        'Las cuentas administradoras se gestionan mediante el seed seguro',
      );
    }
  }

  private validatePasswordBytes(password: string): void {
    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new BadRequestException('La contraseña no puede superar 72 bytes');
    }
  }

  private handleDatabaseError(error: unknown): never {
    if (hasPostgresErrorCode(error, '23505')) {
      throw new ConflictException('Ya existe un usuario con ese correo');
    }
    throw error;
  }
}
