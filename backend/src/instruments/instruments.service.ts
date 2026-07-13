import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInstrumentDto } from './dto/create-instrument.dto';

@Injectable()
export class InstrumentsService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateInstrumentDto) {
    return this.prisma.instrument.create({ data: dto as any });
  }

  findAll() {
    return this.prisma.instrument.findMany({ orderBy: { name: 'asc' } });
  }

  async findOne(id: string) {
    const item = await this.prisma.instrument.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Instrument not found');
    return item;
  }
}
