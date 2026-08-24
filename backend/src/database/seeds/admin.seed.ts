import { INestApplicationContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { UsersService } from '../../users/users.service';

function required(configService: ConfigService, key: string): string {
  const value = configService.get<string>(key)?.trim();

  if (!value) {
    throw new Error(`Debes definir ${key} en el archivo .env`);
  }

  return value;
}

async function seedAdmin(): Promise<void> {
  let app: INestApplicationContext | undefined;

  try {
    app = await NestFactory.createApplicationContext(AppModule, {
      logger: false,
    });

    const configService = app.get(ConfigService);
    const usersService = app.get(UsersService);
    const password = required(configService, 'SEED_ADMIN_PASSWORD');

    if (password.length < 8) {
      throw new Error('SEED_ADMIN_PASSWORD debe tener al menos 8 caracteres');
    }

    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new Error('SEED_ADMIN_PASSWORD no puede superar 72 bytes');
    }

    const result = await usersService.seedAdministrator({
      nombres: configService.get<string>('SEED_ADMIN_NOMBRES', 'Administrador'),
      apellidos: configService.get<string>('SEED_ADMIN_APELLIDOS', 'Sistema'),
      correo: configService.get<string>(
        'SEED_ADMIN_CORREO',
        'admin@ferreteria.com',
      ),
      password,
    });

    const action = result.created ? 'creado' : 'actualizado';
    console.log(
      `Administrador ${action}: ${result.correo} (ID: ${result.idUsuario})`,
    );
  } finally {
    await app?.close();
  }
}

void seedAdmin().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`No se pudo generar el administrador: ${message}`);
  process.exitCode = 1;
});
