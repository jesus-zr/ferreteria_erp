import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString({ message: 'El código debe ser texto' })
  @IsNotEmpty({ message: 'El código es obligatorio' })
  @MaxLength(30, { message: 'El código no puede superar 30 caracteres' })
  @Matches(/^[A-Z0-9._/-]+$/, {
    message:
      'El código solo puede contener letras, números, punto, guion o barra',
  })
  codigo!: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'El nombre debe ser texto' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MaxLength(150, { message: 'El nombre no puede superar 150 caracteres' })
  nombre!: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString({ message: 'La descripción debe ser texto' })
  descripcion?: string | null;

  @Type(() => Number)
  @IsOptional()
  @IsInt({ message: 'El ID de categoría debe ser un número entero' })
  @Min(1, { message: 'El ID de categoría debe ser mayor que cero' })
  idCategoria?: number | null;

  @Type(() => Number)
  @IsOptional()
  @IsInt({ message: 'El ID de ubicación debe ser un número entero' })
  @Min(1, { message: 'El ID de ubicación debe ser mayor que cero' })
  idUbicacion?: number | null;

  @Type(() => Number)
  @IsOptional()
  @IsInt({ message: 'El stock mínimo debe ser un número entero' })
  @Min(0, { message: 'El stock mínimo no puede ser negativo' })
  stockMinimo?: number = 10;

  @Type(() => Number)
  @IsOptional()
  @IsInt({ message: 'El stock inicial debe ser un número entero' })
  @Min(0, { message: 'El stock inicial no puede ser negativo' })
  stockInicial?: number = 0;

  @Type(() => Number)
  @IsOptional()
  @IsNumber(
    { maxDecimalPlaces: 2 },
    {
      message: 'El precio de compra debe ser un número con máximo 2 decimales',
    },
  )
  @Min(0, { message: 'El precio de compra no puede ser negativo' })
  precioCompra?: number | null;

  @Type(() => Number)
  @IsOptional()
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El precio de venta debe ser un número con máximo 2 decimales' },
  )
  @Min(0, { message: 'El precio de venta no puede ser negativo' })
  precioVenta?: number | null;
}
