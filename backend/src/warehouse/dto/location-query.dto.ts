import { Transform, Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class LocationQueryDto {
  @Type(() => Number)
  @IsOptional()
  @IsInt({ message: 'El ID de zona debe ser un número entero' })
  @Min(1, { message: 'El ID de zona debe ser mayor que cero' })
  idZona?: number;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString({ message: 'El criterio de búsqueda debe ser texto' })
  @MaxLength(50, {
    message: 'El criterio de búsqueda no puede superar 50 caracteres',
  })
  buscar?: string;
}
