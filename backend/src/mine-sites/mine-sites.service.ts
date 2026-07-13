import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMineSiteDto } from './dto/create-mine-site.dto';

@Injectable()
export class MineSitesService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateMineSiteDto) {
    return this.prisma.mineSite.create({ data: dto });
  }

  findAll(projectId?: string) {
    return this.prisma.mineSite.findMany({
      where: projectId ? { projectId } : {},
      include: { drillHoles: true, _count: { select: { samples: true } } },
    });
  }

  async findOne(id: string) {
    const site = await this.prisma.mineSite.findUnique({
      where: { id },
      include: { drillHoles: true },
    });
    if (!site) throw new NotFoundException('Mine site not found');
    return site;
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.mineSite.delete({ where: { id } });
  }
}
