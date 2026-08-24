import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class CreateOutputDetailDto {
  @Type(() => Number)
  @IsInt({ message: 'El ID del producto debe ser un número entero' })
  @Min(1, { message: 'El ID del producto debe ser mayor que cero' })
  idProducto!: number;

  @Type(() => Number)
  @IsInt({ message: 'La cantidad debe ser un número entero' })
  @Min(1, { message: 'La cantidad debe ser mayor que cero' })
  @Max(2_147_483_647, { message: 'La cantidad supera el límite permitido' })
  cantidad!: number;
}

export class CreateOutputDto {
  @IsArray({ message: 'Los detalles deben ser una lista' })
  @ArrayMinSize(1, { message: 'La salida debe contener al menos un producto' })
  @ArrayMaxSize(100, { message: 'La salida no puede superar 100 productos' })
  @ValidateNested({ each: true })
  @Type(() => CreateOutputDetailDto)
  detalles!: CreateOutputDetailDto[];
}
