import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SampleStatus, QcResultStatus, ReportStatus } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async summary() {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const [
      totalProjects,
      totalSamples,
      samplesToday,
      samplesInProgress,
      completedTests,
      qcFailures,
      pendingApprovals,
      byStatus,
      byProjectType,
    ] = await Promise.all([
      this.prisma.project.count(),
      this.prisma.sample.count(),
      this.prisma.sample.count({ where: { createdAt: { gte: startOfDay } } }),
      this.prisma.sample.count({
        where: { status: { in: [SampleStatus.IN_PREPARATION, SampleStatus.IN_ANALYSIS, SampleStatus.QUALITY_CHECK] } },
      }),
      this.prisma.analyticalTest.count({ where: { status: 'COMPLETED' } }),
      this.prisma.qualityControl.count({ where: { status: QcResultStatus.FAIL } }),
      this.prisma.report.count({ where: { status: ReportStatus.PENDING_APPROVAL } }),
      this.prisma.sample.groupBy({ by: ['status'], _count: true }),
      this.prisma.project.groupBy({ by: ['type'], _count: true }),
    ]);

    // Average turnaround: collectedAt -> receivedAt for received samples (in days)
    const receivedSamples = await this.prisma.sample.findMany({
      where: { receivedAt: { not: null }, collectedAt: { not: null } },
      select: { collectedAt: true, receivedAt: true },
      take: 500,
    });
    const avgTurnaroundDays =
      receivedSamples.length > 0
        ? receivedSamples.reduce((sum, s) => {
            const diff = (s.receivedAt!.getTime() - s.collectedAt!.getTime()) / (1000 * 60 * 60 * 24);
            return sum + diff;
          }, 0) / receivedSamples.length
        : 0;

    return {
      totalProjects,
      totalSamples,
      samplesToday,
      samplesInProgress,
      completedTests,
      qcFailures,
      pendingApprovals,
      avgTurnaroundDays: Number(avgTurnaroundDays.toFixed(1)),
      byStatus,
      byProjectType,
    };
  }

  async recentActivity(limit = 20) {
    return this.prisma.sampleTracking.findMany({
      take: limit,
      orderBy: { timestamp: 'desc' },
      include: {
        sample: { select: { sampleCode: true } },
        actor: { select: { fullName: true } },
      },
    });
  }
}
