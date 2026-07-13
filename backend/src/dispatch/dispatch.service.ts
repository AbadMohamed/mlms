import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDispatchDto } from './dto/create-dispatch.dto';
import { VerifyDispatchDto } from './dto/verify-dispatch.dto';
import { ReleaseDispatchDto } from './dto/release-dispatch.dto';
import { DispatchStatus, SampleStatus } from '@prisma/client';

@Injectable()
export class DispatchService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateDispatchDto, dispatchedById: string) {
    const dispatchNumber = `DIS-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 90000) + 10000)}`;

    const dispatch = await this.prisma.dispatch.create({
      data: {
        dispatchNumber,
        fromLocation: dto.fromLocation,
        toLaboratory: dto.toLaboratory,
        transportMethod: dto.transportMethod,
        vehicleNumber: dto.vehicleNumber,
        driverName: dto.driverName,
        route: dto.route,
        courierName: dto.courierName,
        trackingNumber: dto.trackingNumber,
        notes: dto.notes,
        dispatchedById,
        status: DispatchStatus.PENDING_APPROVAL,
        expectedCount: dto.sampleIds.length,
      },
    });

    await this.prisma.sample.updateMany({
      where: { id: { in: dto.sampleIds } },
      data: { dispatchId: dispatch.id },
    });

    return this.findOne(dispatch.id);
  }

  findAll(status?: string) {
    return this.prisma.dispatch.findMany({
      where: status ? { status: status as any } : {},
      include: {
        dispatchedBy: { select: { fullName: true } },
        approvedBy: { select: { fullName: true } },
        _count: { select: { samples: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const dispatch = await this.prisma.dispatch.findUnique({
      where: { id },
      include: {
        dispatchedBy: { select: { fullName: true } },
        approvedBy: { select: { fullName: true } },
        samples: { select: { id: true, sampleCode: true, status: true, sealNumber: true, sealStatus: true, packageType: true } },
      },
    });
    if (!dispatch) throw new NotFoundException('Dispatch not found');
    return dispatch;
  }

  async approve(id: string, approvedById: string) {
    const dispatch = await this.findOne(id);
    if (dispatch.status !== DispatchStatus.PENDING_APPROVAL) {
      throw new BadRequestException('Only dispatches pending approval can be approved');
    }
    return this.prisma.dispatch.update({
      where: { id },
      data: { status: DispatchStatus.APPROVED, approvedById, approvedAt: new Date() },
    });
  }

  async release(id: string, dto: ReleaseDispatchDto) {
    const dispatch = await this.findOne(id);
    if (dispatch.status !== DispatchStatus.APPROVED) {
      throw new BadRequestException('Dispatch must be approved before release');
    }

    await this.prisma.dispatch.update({
      where: { id },
      data: {
        status: DispatchStatus.IN_TRANSIT,
        departureTime: new Date(),
        ...(dto.vehicleNumber ? { vehicleNumber: dto.vehicleNumber } : {}),
        ...(dto.driverName ? { driverName: dto.driverName } : {}),
        ...(dto.route ? { route: dto.route } : {}),
        ...(dto.courierName ? { courierName: dto.courierName } : {}),
        ...(dto.trackingNumber ? { trackingNumber: dto.trackingNumber } : {}),
      },
    });

    for (const s of dispatch.samples) {
      await this.prisma.sample.update({ where: { id: s.id }, data: { status: SampleStatus.IN_TRANSIT } });
      await this.prisma.sampleTracking.create({
        data: {
          sampleId: s.id,
          fromStatus: s.status,
          toStatus: SampleStatus.IN_TRANSIT,
          location: dispatch.fromLocation,
          vehicleNumber: dto.vehicleNumber ?? dispatch.vehicleNumber,
          notes: `Dispatched ${dispatch.dispatchNumber} to ${dispatch.toLaboratory} via ${dispatch.transportMethod}${dto.driverName ?? dispatch.driverName ? ` (driver: ${dto.driverName ?? dispatch.driverName})` : ''}${dto.courierName ?? dispatch.courierName ? ` (courier: ${dto.courierName ?? dispatch.courierName})` : ''}`,
        },
      });
    }

    return this.findOne(id);
  }

  async markDelivered(id: string, dto: VerifyDispatchDto) {
    const dispatch = await this.findOne(id);
    if (dispatch.status !== DispatchStatus.IN_TRANSIT) {
      throw new BadRequestException('Only in-transit dispatches can be marked delivered');
    }
    const receivedCount = dto.receivedCount ?? dispatch.samples.length;
    const updated = await this.prisma.dispatch.update({
      where: { id },
      data: {
        status: DispatchStatus.DELIVERED,
        arrivalTime: new Date(),
        receivedCount,
      },
    });
    return { ...updated, countMismatch: receivedCount !== dispatch.expectedCount };
  }

  async cancel(id: string) {
    const dispatch = await this.findOne(id);
    if (dispatch.status === DispatchStatus.DELIVERED) {
      throw new BadRequestException('Cannot cancel a delivered dispatch');
    }
    return this.prisma.dispatch.update({ where: { id }, data: { status: DispatchStatus.CANCELLED } });
  }
}
