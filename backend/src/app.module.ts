import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { MineSitesModule } from './mine-sites/mine-sites.module';
import { DrillHolesModule } from './drill-holes/drill-holes.module';
import { ExplorationModule } from './exploration/exploration.module';
import { DispatchModule } from './dispatch/dispatch.module';
import { FireAssayModule } from './fire-assay/fire-assay.module';
import { IcpLabModule } from './icp-lab/icp-lab.module';
import { SamplesModule } from './samples/samples.module';
import { SampleTrackingModule } from './sample-tracking/sample-tracking.module';
import { PreparationModule } from './preparation/preparation.module';
import { InstrumentsModule } from './instruments/instruments.module';
import { TestMethodsModule } from './test-methods/test-methods.module';
import { AnalyticalTestsModule } from './analytical-tests/analytical-tests.module';
import { QualityControlModule } from './quality-control/quality-control.module';
import { ReportsModule } from './reports/reports.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AuditLogModule } from './audit-log/audit-log.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ProjectsModule,
    MineSitesModule,
    DrillHolesModule,
    ExplorationModule,
    DispatchModule,
    FireAssayModule,
    IcpLabModule,
    SamplesModule,
    SampleTrackingModule,
    PreparationModule,
    InstrumentsModule,
    TestMethodsModule,
    AnalyticalTestsModule,
    QualityControlModule,
    ReportsModule,
    DashboardModule,
    NotificationsModule,
    AuditLogModule,
  ],
})
export class AppModule {}
