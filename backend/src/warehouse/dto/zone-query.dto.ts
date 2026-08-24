import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class ZoneQueryDto {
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
