import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CategoryQueryDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString({ message: 'El criterio de búsqueda debe ser texto' })
  @MaxLength(100, {
    message: 'El criterio de búsqueda no puede superar 100 caracteres',
  })
  buscar?: string;
}
