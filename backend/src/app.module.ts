import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module.js';
import { VpnModule } from './vpn/vpn.module.js';
import { LabsModule } from './labs/labs.module.js';
import { UsersModule } from './users/users.module.js';
import { ContentModule } from './content/content.module.js';
import { MachinesModule } from './machines/machines.module.js';
import { FlagsModule } from './flags/flags.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { EventsModule } from './events/events.module.js';
import { validateEnv } from './config/env.validation.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    ScheduleModule.forRoot(),
    // Rate-limit: el módulo provee el almacenamiento; el guard se aplica solo en
    // las rutas sensibles (login/registro/flag), no global, para no estorbar el
    // sondeo del frontend (p. ej. /labs/status). ttl en ms.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 60 }]),
    PrismaModule,
    EventsModule,
    AuthModule,
    VpnModule,
    LabsModule,
    UsersModule,
    ContentModule,
    MachinesModule,
    FlagsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
