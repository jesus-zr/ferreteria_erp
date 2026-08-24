import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { CompanyConfigurationController } from './company-configuration.controller';
import { CompanyConfigurationService } from './company-configuration.service';
import { Configuracion } from './entities/configuracion.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Configuracion]), AuthModule],
  controllers: [CompanyConfigurationController],
  providers: [CompanyConfigurationService],
  exports: [CompanyConfigurationService],
})
export class CompanyConfigurationModule {}
