import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class EntryQueryDto {
  @Type(() => Number)
  @IsOptional()
  @IsInt({ message: 'El ID del proveedor debe ser un número entero' })
  @Min(1, { message: 'El ID del proveedor debe ser mayor que cero' })
  idProveedor?: number;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString({ message: 'El número de factura debe ser texto' })
  @MaxLength(50, {
    message: 'El número de factura no puede superar 50 caracteres',
  })
  numeroFactura?: string;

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
