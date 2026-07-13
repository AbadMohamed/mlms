import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';
import { ReportStatus } from '@prisma/client';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateReportDto, generatedById: string) {
    const reportNumber = `RPT-${new Date().getFullYear()}-${Math.floor(Math.random() * 90000) + 10000}`;
    return this.prisma.report.create({
      data: { ...dto, reportNumber, generatedById, status: ReportStatus.DRAFT },
    });
  }

  findAll(projectId?: string, status?: string) {
    return this.prisma.report.findMany({
      where: {
        ...(projectId ? { projectId } : {}),
        ...(status ? { status: status as any } : {}),
      },
      include: { project: { select: { name: true } }, generatedBy: { select: { fullName: true } }, approvedBy: { select: { fullName: true } } },
      orderBy: { generatedAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const report = await this.prisma.report.findUnique({
      where: { id },
      include: { project: { include: { samples: { include: { analyticalTests: { include: { results: true, testMethod: true } } } } } } },
    });
    if (!report) throw new NotFoundException('Report not found');
    return report;
  }

  async submitForApproval(id: string) {
    await this.findOne(id);
    return this.prisma.report.update({ where: { id }, data: { status: ReportStatus.PENDING_APPROVAL } });
  }

  async approve(id: string, approvedById: string) {
    await this.findOne(id);
    return this.prisma.report.update({
      where: { id },
      data: { status: ReportStatus.APPROVED, approvedById, approvedAt: new Date() },
    });
  }

  async send(id: string) {
    await this.findOne(id);
    return this.prisma.report.update({ where: { id }, data: { status: ReportStatus.SENT } });
  }
}
