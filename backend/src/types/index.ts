export enum UserRole {
  FLEET_ADMIN = 'FLEET_ADMIN',
  CREW_MEMBER = 'CREW_MEMBER'
}

export enum IssuePriority {
  LOW = 'Low',
  MED = 'Med',
  HIGH = 'High'
}

export enum IssueStatus {
  OPEN = 'Open',
  RESOLVED = 'Resolved'
}

export enum VesselStatus {
  ACTIVE = 'Active',
  INACTIVE = 'Inactive',
  MAINTENANCE = 'Maintenance'
}

export interface User {
  id: number;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export interface Vessel {
  id: number;
  name: string;
  imo: string;
  flag: string;
  type: string;
  status: VesselStatus;
  lastInspectionDate: string;
}

export interface Issue {
  id: number;
  vesselId: number;
  category: string;
  description: string;
  priority: IssuePriority;
  status: IssueStatus;
  createdAt: string;
  createdBy?: number;
}

export interface UserVesselAssignment {
  userId: number;
  vesselId: number;
}

export interface JwtPayload {
  userId: number;
  email: string;
  role: UserRole;
}
