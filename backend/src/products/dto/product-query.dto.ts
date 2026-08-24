import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

function toBoolean(value: unknown): unknown {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return value;
}

export class ProductQueryDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString({ message: 'El criterio de búsqueda debe ser texto' })
  @MaxLength(150, {
    message: 'El criterio de búsqueda no puede superar 150 caracteres',
  })
  buscar?: string;

  @Type(() => Number)
  @IsOptional()
  @IsInt({ message: 'El ID de categoría debe ser un número entero' })
  @Min(1, { message: 'El ID de categoría debe ser mayor que cero' })
  idCategoria?: number;

  @Type(() => Number)
  @IsOptional()
  @IsInt({ message: 'El ID de ubicación debe ser un número entero' })
  @Min(1, { message: 'El ID de ubicación debe ser mayor que cero' })
  idUbicacion?: number;

  @Transform(({ value }: { value: unknown }) => toBoolean(value))
  @IsBoolean({ message: 'El estado debe ser true o false' })
  estado: boolean = true;

  @Transform(({ value }: { value: unknown }) => toBoolean(value))
  @IsOptional()
  @IsBoolean({ message: 'stockBajo debe ser true o false' })
  stockBajo?: boolean;

  @Type(() => Number)
  @IsInt({ message: 'La página debe ser un número entero' })
  @Min(1, { message: 'La página debe ser mayor que cero' })
  pagina: number = 1;

  @Type(() => Number)
  @IsInt({ message: 'El límite debe ser un número entero' })
  @Min(1, { message: 'El límite debe ser mayor que cero' })
  @Max(100, { message: 'El límite máximo es 100' })
  limite: number = 20;
}
