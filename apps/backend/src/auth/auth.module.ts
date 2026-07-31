import { Module, forwardRef } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
import { JwtAuthGuard } from './jwt-auth.guard';
import { ServiceClientsBootstrap } from './service-clients.bootstrap';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersModule } from '../users/users.module';
import { ContactsModule } from '../contacts/contacts.module';

/**
 * AuthModule exporta autenticação JWT completa
 * Integra: AuthService, AuthController, JwtStrategy, JwtAuthGuard
 */
@Module({
  imports: [
    PrismaModule,
    PassportModule,
    UsersModule,
    forwardRef(() => ContactsModule),
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: { expiresIn: '2h' },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [AuthService, JwtStrategy, JwtAuthGuard, ServiceClientsBootstrap],
  controllers: [AuthController],
  exports: [JwtAuthGuard, JwtStrategy, AuthService],
})
export class AuthModule {}
