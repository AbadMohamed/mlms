import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GenerateGridDto } from './dto/generate-grid.dto';
import { UpdateGridDto } from './dto/update-grid.dto';
import { CreateStudyDto } from './dto/create-study.dto';

@Injectable()
export class ExplorationService {
  constructor(private prisma: PrismaService) {}

  // ---------------- Grids ----------------

  async generateGrid(projectId: string, dto: GenerateGridDto) {
    const { rows, cols, minLatitude, maxLatitude, minLongitude, maxLongitude } = dto;
    const latStep = (maxLatitude - minLatitude) / rows;
    const lngStep = (maxLongitude - minLongitude) / cols;

    const cells: any[] = [];
    for (let r = 0; r < rows; r++) {
      const rowLabel = String.fromCharCode(65 + r); // A, B, C...
      const rowMaxLat = maxLatitude - r * latStep;
      const rowMinLat = rowMaxLat - latStep;

      for (let c = 1; c <= cols; c++) {
        const colMinLng = minLongitude + (c - 1) * lngStep;
        const colMaxLng = colMinLng + lngStep;

        cells.push({
          projectId,
          gridRef: `${rowLabel}${c}`,
          rowLabel,
          colIndex: c,
          minLatitude: rowMinLat,
          maxLatitude: rowMaxLat,
          minLongitude: colMinLng,
          maxLongitude: colMaxLng,
          centerLatitude: (rowMinLat + rowMaxLat) / 2,
          centerLongitude: (colMinLng + colMaxLng) / 2,
        });
      }
    }

    await this.prisma.project.update({
      where: { id: projectId },
      data: {
        gridRows: rows,
        gridCols: cols,
        boundaryMinLat: minLatitude,
        boundaryMaxLat: maxLatitude,
        boundaryMinLng: minLongitude,
        boundaryMaxLng: maxLongitude,
      },
    });

    await this.prisma.explorationGrid.createMany({ data: cells, skipDuplicates: true });
    return this.findAllGrids(projectId);
  }

  findAllGrids(projectId: string) {
    return this.prisma.explorationGrid.findMany({
      where: { projectId },
      include: {
        responsibleGeologist: { select: { id: true, fullName: true } },
        _count: { select: { samples: true } },
      },
      orderBy: [{ rowLabel: 'asc' }, { colIndex: 'asc' }],
    });
  }

  async updateGrid(id: string, dto: UpdateGridDto) {
    const grid = await this.prisma.explorationGrid.findUnique({ where: { id } });
    if (!grid) throw new NotFoundException('Exploration grid cell not found');
    return this.prisma.explorationGrid.update({ where: { id }, data: dto });
  }

  // ---------------- Desktop Studies ----------------

  createStudy(dto: CreateStudyDto, studiedById: string) {
    return this.prisma.explorationStudy.create({ data: { ...dto, studiedById } });
  }

  findAllStudies(projectId: string) {
    return this.prisma.explorationStudy.findMany({
      where: { projectId },
      include: { studiedBy: { select: { fullName: true } } },
      orderBy: { studiedAt: 'desc' },
    });
  }

  async removeStudy(id: string) {
    const study = await this.prisma.explorationStudy.findUnique({ where: { id } });
    if (!study) throw new NotFoundException('Study record not found');
    return this.prisma.explorationStudy.delete({ where: { id } });
  }
}
