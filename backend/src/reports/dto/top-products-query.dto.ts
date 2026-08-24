import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';
import { ReportDateRangeDto } from './report-date-range.dto';

export class TopProductsQueryDto extends ReportDateRangeDto {
  @Type(() => Number)
  @IsInt({ message: 'El límite debe ser un número entero' })
  @Min(1, { message: 'El límite debe ser mayor que cero' })
  @Max(50, { message: 'El límite máximo es 50' })
  limite: number = 10;
}
