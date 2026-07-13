import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditLogService {
  constructor(private prisma: PrismaService) {}

  findAll(entity?: string, limit = 100) {
    return this.prisma.auditLog.findMany({
      where: entity ? { entity } : {},
      orderBy: { timestamp: 'desc' },
      take: limit,
      include: { user: { select: { fullName: true, role: true } } },
    });
  }
}
