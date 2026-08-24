import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

function trim(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export class UpdateCompanyConfigurationDto {
  @Transform(({ value }: { value: unknown }) => trim(value))
  @IsOptional()
  @IsString({ message: 'El nombre de la empresa debe ser texto' })
  @MaxLength(150, {
    message: 'El nombre de la empresa no puede superar 150 caracteres',
  })
  nombreEmpresa?: string | null;

  @Transform(({ value }: { value: unknown }) => trim(value))
  @IsOptional()
  @Matches(/^\d{11}$/, {
    message: 'El RUC debe contener exactamente 11 dígitos',
  })
  ruc?: string | null;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsOptional()
  @IsString({ message: 'La moneda debe ser texto' })
  @MinLength(3, { message: 'La moneda debe contener al menos 3 caracteres' })
  @MaxLength(10, { message: 'La moneda no puede superar 10 caracteres' })
  @Matches(/^[A-Z]+$/, {
    message: 'La moneda solo puede contener letras',
  })
  moneda?: string | null;

  @Transform(({ value }: { value: unknown }) => trim(value))
  @IsOptional()
  @IsString({ message: 'La zona horaria debe ser texto' })
  @MaxLength(50, {
    message: 'La zona horaria no puede superar 50 caracteres',
  })
  zonaHoraria?: string | null;

  @Transform(({ value }: { value: unknown }) => trim(value))
  @IsOptional()
  @IsString({ message: 'La dirección debe ser texto' })
  direccion?: string | null;

  @Transform(({ value }: { value: unknown }) => trim(value))
  @IsOptional()
  @IsString({ message: 'El teléfono debe ser texto' })
  @MaxLength(20, { message: 'El teléfono no puede superar 20 caracteres' })
  @Matches(/^[0-9+()\-\s]+$/, {
    message: 'El teléfono contiene caracteres no permitidos',
  })
  telefono?: string | null;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsOptional()
  @IsEmail({}, { message: 'El correo no tiene un formato válido' })
  @MaxLength(100, { message: 'El correo no puede superar 100 caracteres' })
  correo?: string | null;
}
