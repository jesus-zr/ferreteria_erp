import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { RolUsuario } from '../entities/usuario.entity';

export class CreateUserDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Los nombres deben ser texto' })
  @IsNotEmpty({ message: 'Los nombres son obligatorios' })
  @MaxLength(100, { message: 'Los nombres no pueden superar 100 caracteres' })
  nombres!: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString({ message: 'Los apellidos deben ser texto' })
  @MaxLength(100, {
    message: 'Los apellidos no pueden superar 100 caracteres',
  })
  apellidos?: string | null;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'El correo no tiene un formato válido' })
  @MaxLength(100, { message: 'El correo no puede superar 100 caracteres' })
  correo!: string;

  @IsString({ message: 'La contraseña debe ser texto' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(72, {
    message: 'La contraseña no puede superar 72 caracteres',
  })
  password!: string;

  @IsIn([RolUsuario.ALMACEN, RolUsuario.VENTAS], {
    message: 'El rol debe ser almacen o ventas',
  })
  rol!: RolUsuario.ALMACEN | RolUsuario.VENTAS;
}
