export type UserRole =
  | 'ADMIN' | 'LAB_MANAGER' | 'GEOLOGIST' | 'LAB_TECHNICIAN'
  | 'CHEMIST' | 'QUALITY_OFFICER' | 'MINING_ENGINEER' | 'SURVEYOR' | 'GIS_SPECIALIST' | 'CLIENT';

export type ProjectType = 'GREENFIELD' | 'BROWNFIELD';
export type ProjectStatus = 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'CLOSED';

export type SampleStatus =
  | 'COLLECTED' | 'IN_TRANSIT' | 'RECEIVED' | 'IN_PREPARATION' | 'IN_ANALYSIS'
  | 'QUALITY_CHECK' | 'VALIDATED' | 'APPROVED' | 'REPORTED' | 'ARCHIVED'
  | 'DISPOSED' | 'REJECTED';

export type SamplePriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  themePreference?: string;
}

export interface Project {
  id: string;
  code: string;
  name: string;
  type: ProjectType;
  status: ProjectStatus;
  client?: string;
  areaSqKm?: number;
  explorationLicence?: string;
  createdAt: string;
  _count?: { samples: number; mineSites: number };
  manager?: { id: string; fullName: string };
}

export interface Sample {
  id: string;
  sampleCode: string;
  labNumber?: string;
  status: SampleStatus;
  priority: SamplePriority;
  rockType: string;
  depth?: number;
  weightCollected?: number;
  weightReceived?: number;
  createdAt: string;
  project?: { name: string; type: ProjectType };
  mineSite?: { name: string };
  collector?: { fullName: string };
  qrCode?: string;
}

export interface DashboardSummary {
  totalProjects: number;
  totalSamples: number;
  samplesToday: number;
  samplesInProgress: number;
  completedTests: number;
  qcFailures: number;
  pendingApprovals: number;
  avgTurnaroundDays: number;
  byStatus: { status: SampleStatus; _count: number }[];
  byProjectType: { type: ProjectType; _count: number }[];
}
