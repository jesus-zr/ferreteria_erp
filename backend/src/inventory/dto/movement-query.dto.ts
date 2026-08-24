import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { TipoMovimiento } from '../entities/movimiento-inventario.entity';

export class MovementQueryDto {
  @Type(() => Number)
  @IsOptional()
  @IsInt({ message: 'El ID del producto debe ser un número entero' })
  @Min(1, { message: 'El ID del producto debe ser mayor que cero' })
  idProducto?: number;

  @IsOptional()
  @IsEnum(TipoMovimiento, {
    message: 'El tipo debe ser entrada o salida',
  })
  tipo?: TipoMovimiento;

  @Type(() => Number)
  @IsOptional()
  @IsInt({ message: 'El ID del usuario debe ser un número entero' })
  @Min(1, { message: 'El ID del usuario debe ser mayor que cero' })
  idUsuario?: number;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString({ message: 'El criterio de búsqueda debe ser texto' })
  @MaxLength(150, {
    message: 'El criterio de búsqueda no puede superar 150 caracteres',
  })
  buscar?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'La fecha desde debe usar el formato YYYY-MM-DD',
  })
  @IsDateString({}, { message: 'La fecha desde no tiene un formato válido' })
  desde?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'La fecha hasta debe usar el formato YYYY-MM-DD',
  })
  @IsDateString({}, { message: 'La fecha hasta no tiene un formato válido' })
  hasta?: string;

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
