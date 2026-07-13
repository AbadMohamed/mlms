import { PrismaClient, UserRole, ProjectType, ProjectStatus, RockType, SamplePriority, SampleStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding MLMS database...');

  const passwordHash = await bcrypt.hash('ChangeMe123!', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@gcla.go.tz' },
    update: {},
    create: {
      fullName: 'System Administrator',
      email: 'admin@gcla.go.tz',
      passwordHash,
      role: UserRole.ADMIN,
      department: 'ICT',
    },
  });

  const labManager = await prisma.user.upsert({
    where: { email: 'labmanager@gcla.go.tz' },
    update: {},
    create: {
      fullName: 'Grace Mushi',
      email: 'labmanager@gcla.go.tz',
      passwordHash,
      role: UserRole.LAB_MANAGER,
      department: 'Laboratory',
    },
  });

  const geologist = await prisma.user.upsert({
    where: { email: 'geologist@gcla.go.tz' },
    update: {},
    create: {
      fullName: 'John Mwakalinga',
      email: 'geologist@gcla.go.tz',
      passwordHash,
      role: UserRole.GEOLOGIST,
      department: 'Exploration',
    },
  });

  const chemist = await prisma.user.upsert({
    where: { email: 'chemist@gcla.go.tz' },
    update: {},
    create: {
      fullName: 'Amina Rashid',
      email: 'chemist@gcla.go.tz',
      passwordHash,
      role: UserRole.CHEMIST,
      department: 'Laboratory',
    },
  });

  const qualityOfficer = await prisma.user.upsert({
    where: { email: 'qc@gcla.go.tz' },
    update: {},
    create: {
      fullName: 'Peter Massawe',
      email: 'qc@gcla.go.tz',
      passwordHash,
      role: UserRole.QUALITY_OFFICER,
      department: 'Quality Assurance',
    },
  });

  const project = await prisma.project.upsert({
    where: { code: 'GOLD-LV-01' },
    update: {},
    create: {
      code: 'GOLD-LV-01',
      name: 'Lake Victoria Gold Project',
      type: ProjectType.GREENFIELD,
      status: ProjectStatus.ACTIVE,
      explorationLicence: 'PL-2026-00451',
      client: 'Nyanzaga Mining Co. Ltd',
      areaSqKm: 50,
      description: 'Greenfield gold exploration project in the Lake Victoria goldfields.',
      managerId: labManager.id,
    },
  });

  const mineSite = await prisma.mineSite.create({
    data: {
      projectId: project.id,
      name: 'Grid A1',
      gridRef: 'A1',
      latitude: -2.5164,
      longitude: 32.9175,
      description: 'Primary exploration grid, Lake Victoria goldfields.',
    },
  });

  const drillHole = await prisma.drillHole.create({
    data: {
      mineSiteId: mineSite.id,
      holeNumber: 'DH-001',
      depthTotal: 120,
      azimuth: 45,
      dip: -60,
      latitude: -2.5164,
      longitude: 32.9175,
    },
  });

  const testMethods = await Promise.all([
    prisma.testMethod.upsert({ where: { code: 'FIRE_ASSAY' }, update: {}, create: { code: 'FIRE_ASSAY', name: 'Fire Assay', description: 'Used for gold determination.', defaultUnit: 'g/t' } }),
    prisma.testMethod.upsert({ where: { code: 'ICP_OES' }, update: {}, create: { code: 'ICP_OES', name: 'ICP-OES', description: 'Multi-element concentration analysis.', defaultUnit: 'ppm' } }),
    prisma.testMethod.upsert({ where: { code: 'ICP_MS' }, update: {}, create: { code: 'ICP_MS', name: 'ICP-MS', description: 'Trace metal detection.', defaultUnit: 'ppb' } }),
    prisma.testMethod.upsert({ where: { code: 'XRF' }, update: {}, create: { code: 'XRF', name: 'XRF', description: 'Rapid elemental composition.', defaultUnit: '%' } }),
    prisma.testMethod.upsert({ where: { code: 'AAS' }, update: {}, create: { code: 'AAS', name: 'AAS', description: 'Specific metal concentration.', defaultUnit: 'ppm' } }),
    prisma.testMethod.upsert({ where: { code: 'MOISTURE' }, update: {}, create: { code: 'MOISTURE', name: 'Moisture Analysis', description: 'Water content determination.', defaultUnit: '%' } }),
    prisma.testMethod.upsert({ where: { code: 'SULFUR' }, update: {}, create: { code: 'SULFUR', name: 'Sulfur Analysis', description: 'Sulfur level determination.', defaultUnit: '%' } }),
  ]);

  const instrument = await prisma.instrument.upsert({
    where: { serialNumber: 'ICP-2026-001' },
    update: {},
    create: {
      name: 'ICP-OES Analyzer',
      type: 'ICP-OES',
      model: 'Optima 8300',
      serialNumber: 'ICP-2026-001',
      calibrationDate: new Date('2026-06-01'),
      nextCalibration: new Date('2026-12-01'),
      status: 'ACTIVE',
    },
  });

  const sample = await prisma.sample.upsert({
    where: { sampleCode: 'GOLD-0001' },
    update: {},
    create: {
      sampleCode: 'GOLD-0001',
      projectId: project.id,
      mineSiteId: mineSite.id,
      drillHoleId: drillHole.id,
      rockType: RockType.ROCK,
      depth: 20,
      weightCollected: 2.3,
      latitude: -2.5164,
      longitude: 32.9175,
      weather: 'Sunny',
      remarks: 'Visible sulphides',
      requestedTests: ['FIRE_ASSAY'],
      priority: SamplePriority.HIGH,
      status: SampleStatus.RECEIVED,
      collectorId: geologist.id,
      collectedAt: new Date('2026-07-12'),
      receiverId: labManager.id,
      receivedAt: new Date('2026-07-13'),
      weightReceived: 2.28,
      labNumber: 'LAB202600045',
      receptionCondition: 'Good',
    },
  });

  await prisma.sampleTracking.createMany({
    data: [
      { sampleId: sample.id, toStatus: SampleStatus.COLLECTED, actorId: geologist.id, notes: 'Sample registered in the field' },
      { sampleId: sample.id, fromStatus: SampleStatus.COLLECTED, toStatus: SampleStatus.RECEIVED, actorId: labManager.id, location: 'Laboratory Reception', notes: 'Received - condition: Good' },
    ],
  });

  console.log('Seed complete.');
  console.log('Login with: admin@gcla.go.tz / ChangeMe123!  (all seeded users share this password)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
