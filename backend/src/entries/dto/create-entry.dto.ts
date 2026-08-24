import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export class CreateEntryDetailDto {
  @Type(() => Number)
  @IsInt({ message: 'El ID del producto debe ser un número entero' })
  @Min(1, { message: 'El ID del producto debe ser mayor que cero' })
  idProducto!: number;

  @Type(() => Number)
  @IsInt({ message: 'La cantidad debe ser un número entero' })
  @Min(1, { message: 'La cantidad debe ser mayor que cero' })
  @Max(2_147_483_647, { message: 'La cantidad supera el límite permitido' })
  cantidad!: number;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El precio unitario debe tener máximo 2 decimales' },
  )
  @Min(0, { message: 'El precio unitario no puede ser negativo' })
  @Max(99_999_999.99, {
    message: 'El precio unitario supera el límite permitido',
  })
  precioUnitario!: number;
}

export class CreateEntryDto {
  @Type(() => Number)
  @IsOptional()
  @IsInt({ message: 'El ID del proveedor debe ser un número entero' })
  @Min(1, { message: 'El ID del proveedor debe ser mayor que cero' })
  idProveedor?: number | null;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString({ message: 'El número de factura debe ser texto' })
  @IsNotEmpty({ message: 'El número de factura no puede estar vacío' })
  @MaxLength(50, {
    message: 'El número de factura no puede superar 50 caracteres',
  })
  numeroFactura?: string | null;

  @IsArray({ message: 'Los detalles deben ser una lista' })
  @ArrayMinSize(1, { message: 'La entrada debe contener al menos un producto' })
  @ArrayMaxSize(100, { message: 'La entrada no puede superar 100 productos' })
  @ValidateNested({ each: true })
  @Type(() => CreateEntryDetailDto)
  detalles!: CreateEntryDetailDto[];
}
