import { Transform, Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class UpdateLocationDto {
  @Type(() => Number)
  @IsOptional()
  @IsInt({ message: 'El ID de zona debe ser un número entero' })
  @Min(1, { message: 'El ID de zona debe ser mayor que cero' })
  idZona?: number;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString({ message: 'El estante debe ser texto' })
  @MaxLength(20, { message: 'El estante no puede superar 20 caracteres' })
  estante?: string | null;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString({ message: 'El nivel debe ser texto' })
  @MaxLength(20, { message: 'El nivel no puede superar 20 caracteres' })
  nivel?: string | null;
}
