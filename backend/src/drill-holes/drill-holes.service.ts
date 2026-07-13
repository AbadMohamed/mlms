import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDrillHoleDto } from './dto/create-drill-hole.dto';

@Injectable()
export class DrillHolesService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateDrillHoleDto) {
    return this.prisma.drillHole.create({ data: dto });
  }

  findAll(mineSiteId?: string) {
    return this.prisma.drillHole.findMany({ where: mineSiteId ? { mineSiteId } : {} });
  }

  async findOne(id: string) {
    const hole = await this.prisma.drillHole.findUnique({ where: { id }, include: { samples: true } });
    if (!hole) throw new NotFoundException('Drill hole not found');
    return hole;
  }
}
