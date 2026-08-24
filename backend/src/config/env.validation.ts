type Environment = Record<string, unknown>;

function requiredString(config: Environment, key: string): string {
  const value = config[key];

  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`La variable de entorno ${key} es obligatoria`);
  }

  return value;
}

function port(config: Environment, key: string, fallback?: number): number {
  const rawValue = config[key] ?? fallback;
  const value = Number(rawValue);

  if (!Number.isInteger(value) || value < 1 || value > 65535) {
    throw new Error(`La variable de entorno ${key} debe ser un puerto válido`);
  }

  return value;
}

function boolean(config: Environment, key: string, fallback = false): boolean {
  const value = config[key];

  if (value === undefined) {
    return fallback;
  }

  if (value === true || value === 'true') {
    return true;
  }

  if (value === false || value === 'false') {
    return false;
  }

  throw new Error(`La variable de entorno ${key} debe ser true o false`);
}

function positiveInteger(
  config: Environment,
  key: string,
  fallback: number,
): number {
  const value = Number(config[key] ?? fallback);

  if (!Number.isSafeInteger(value) || value < 1) {
    throw new Error(
      `La variable de entorno ${key} debe ser un entero positivo`,
    );
  }

  return value;
}

export function validateEnvironment(config: Environment): Environment {
  return {
    ...config,
    PORT: port(config, 'PORT', 3000),
    DB_HOST: requiredString(config, 'DB_HOST'),
    DB_PORT: port(config, 'DB_PORT', 5432),
    DB_USER: requiredString(config, 'DB_USER'),
    DB_PASSWORD: requiredString(config, 'DB_PASSWORD'),
    DB_NAME: requiredString(config, 'DB_NAME'),
    DB_SSL: boolean(config, 'DB_SSL'),
    JWT_SECRET: requiredString(config, 'JWT_SECRET'),
    JWT_EXPIRES_IN_SECONDS: positiveInteger(
      config,
      'JWT_EXPIRES_IN_SECONDS',
      28800,
    ),
  };
}
