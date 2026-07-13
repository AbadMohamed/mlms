import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SampleTrackingService {
  constructor(private prisma: PrismaService) {}

  findForSample(sampleId: string) {
    return this.prisma.sampleTracking.findMany({
      where: { sampleId },
      orderBy: { timestamp: 'asc' },
      include: { actor: { select: { fullName: true, role: true } } },
    });
  }
}
