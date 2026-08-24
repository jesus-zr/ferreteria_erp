import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { TipoAlertaStock } from '../entities/alerta-stock.entity';

function toBoolean(value: unknown): unknown {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return value;
}

export class AlertQueryDto {
  @Type(() => Number)
  @IsOptional()
  @IsInt({ message: 'El ID del producto debe ser un número entero' })
  @Min(1, { message: 'El ID del producto debe ser mayor que cero' })
  idProducto?: number;

  @IsOptional()
  @IsEnum(TipoAlertaStock, {
    message: 'El tipo debe ser stock_bajo o sin_stock',
  })
  tipoAlerta?: TipoAlertaStock;

  @Transform(({ value }: { value: unknown }) => toBoolean(value))
  @IsOptional()
  @IsBoolean({ message: 'atendida debe ser true o false' })
  atendida?: boolean;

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
  @IsInt({ message: 'La página debe ser un número entero' })
  @Min(1, { message: 'La página debe ser mayor que cero' })
  pagina: number = 1;

  @Type(() => Number)
  @IsInt({ message: 'El límite debe ser un número entero' })
  @Min(1, { message: 'El límite debe ser mayor que cero' })
  @Max(100, { message: 'El límite máximo es 100' })
  limite: number = 20;
}
