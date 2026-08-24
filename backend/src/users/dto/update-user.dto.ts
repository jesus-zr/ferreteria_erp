import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { RolUsuario } from '../entities/usuario.entity';

export class UpdateUserDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString({ message: 'Los nombres deben ser texto' })
  @IsNotEmpty({ message: 'Los nombres no pueden estar vacíos' })
  @MaxLength(100, { message: 'Los nombres no pueden superar 100 caracteres' })
  nombres?: string;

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
  @IsOptional()
  @IsEmail({}, { message: 'El correo no tiene un formato válido' })
  @MaxLength(100, { message: 'El correo no puede superar 100 caracteres' })
  correo?: string;

  @IsOptional()
  @IsIn([RolUsuario.ALMACEN, RolUsuario.VENTAS], {
    message: 'El rol debe ser almacen o ventas',
  })
  rol?: RolUsuario.ALMACEN | RolUsuario.VENTAS;
}
