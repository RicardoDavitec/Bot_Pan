import { Global, Module } from '@nestjs/common';
import { ConfigAdminService } from './config.service';
import { ConfigController } from './config.controller';

/** Instancia unica das configuracoes (cache do banco) para todos os modulos. */
@Global()
@Module({
  controllers: [ConfigController],
  providers: [ConfigAdminService],
  exports: [ConfigAdminService],
})
export class AdminConfigModule {}
