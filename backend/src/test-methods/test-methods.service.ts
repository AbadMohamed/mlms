import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTestMethodDto } from './dto/create-test-method.dto';

@Injectable()
export class TestMethodsService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateTestMethodDto) {
    return this.prisma.testMethod.create({ data: dto });
  }

  findAll() {
    return this.prisma.testMethod.findMany({ orderBy: { name: 'asc' } });
  }

  async findOne(id: string) {
    const item = await this.prisma.testMethod.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Test method not found');
    return item;
  }
}
