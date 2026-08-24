import { IsDateString, Matches } from 'class-validator';

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function firstDayOfCurrentMonth(): string {
  const today = new Date();
  return formatDate(new Date(today.getFullYear(), today.getMonth(), 1));
}

export class ReportDateRangeDto {
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'La fecha desde debe usar el formato YYYY-MM-DD',
  })
  @IsDateString({}, { message: 'La fecha desde no tiene un formato válido' })
  desde: string = firstDayOfCurrentMonth();

  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'La fecha hasta debe usar el formato YYYY-MM-DD',
  })
  @IsDateString({}, { message: 'La fecha hasta no tiene un formato válido' })
  hasta: string = formatDate(new Date());
}
