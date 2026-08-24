import { QueryFailedError } from 'typeorm';

interface PostgresDriverError {
  code?: string;
}

export function hasPostgresErrorCode(error: unknown, code: string): boolean {
  if (!(error instanceof QueryFailedError)) {
    return false;
  }

  return (error.driverError as PostgresDriverError).code === code;
}
