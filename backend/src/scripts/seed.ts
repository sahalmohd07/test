import bcrypt from 'bcryptjs';
import { db } from '../db/database';
import { UserRole, VesselStatus, IssuePriority, IssueStatus } from '../types';

async function seed() {
  try {
    console.log('Starting seed...');

    // Initialize tables
    await db.initializeTables();

    // Clear existing data
    await db.run('DELETE FROM issues');
    await db.run('DELETE FROM user_vessel_assignments');
    await db.run('DELETE FROM vessels');
    await db.run('DELETE FROM users');

    // Create users
    const adminPassword = await bcrypt.hash('admin123', 10);
    const crewPassword = await bcrypt.hash('crew123', 10);

    const adminResult = await db.run(
      'INSERT INTO users (email, passwordHash, role) VALUES (?, ?, ?)',
      ['admin@fleet.com', adminPassword, UserRole.FLEET_ADMIN]
    );
    const adminId = adminResult.lastID;

    const crewResult = await db.run(
      'INSERT INTO users (email, passwordHash, role) VALUES (?, ?, ?)',
      ['crew@vessel.com', crewPassword, UserRole.CREW_MEMBER]
    );
    const crewId = crewResult.lastID;

    console.log(`Created admin user (ID: ${adminId}) and crew user (ID: ${crewId})`);

    // Create vessels
    const vessels = [
      {
        name: 'MV Ocean Star',
        imo: 'IMO1234567',
        flag: 'Panama',
        type: 'Container Ship',
        status: VesselStatus.ACTIVE,
        lastInspectionDate: '2023-06-15',
      },
      {
        name: 'MV Sea Breeze',
        imo: 'IMO2345678',
        flag: 'Liberia',
        type: 'Bulk Carrier',
        status: VesselStatus.ACTIVE,
        lastInspectionDate: '2023-08-20',
      },
      {
        name: 'MV Wave Runner',
        imo: 'IMO3456789',
        flag: 'Marshall Islands',
        type: 'Tanker',
        status: VesselStatus.MAINTENANCE,
        lastInspectionDate: '2023-05-10',
      },
    ];

    const vesselIds: number[] = [];
    for (const vessel of vessels) {
      const result = await db.run(
        'INSERT INTO vessels (name, imo, flag, type, status, lastInspectionDate) VALUES (?, ?, ?, ?, ?, ?)',
        [vessel.name, vessel.imo, vessel.flag, vessel.type, vessel.status, vessel.lastInspectionDate]
      );
      vesselIds.push(result.lastID);
    }

    console.log(`Created ${vessels.length} vessels`);

    // Assign crew member to first two vessels
    await db.run(
      'INSERT INTO user_vessel_assignments (userId, vesselId) VALUES (?, ?)',
      [crewId, vesselIds[0]]
    );
    await db.run(
      'INSERT INTO user_vessel_assignments (userId, vesselId) VALUES (?, ?)',
      [crewId, vesselIds[1]]
    );

    console.log('Assigned crew member to vessels');

    // Create issues
    const issues = [
      {
        vesselId: vesselIds[0],
        category: 'Engine',
        description: 'Unusual noise from main engine during operation',
        priority: IssuePriority.HIGH,
        status: IssueStatus.OPEN,
        createdBy: crewId,
      },
      {
        vesselId: vesselIds[0],
        category: 'Navigation',
        description: 'GPS system needs calibration',
        priority: IssuePriority.MED,
        status: IssueStatus.OPEN,
        createdBy: crewId,
      },
      {
        vesselId: vesselIds[1],
        category: 'Safety',
        description: 'Lifeboat inspection due',
        priority: IssuePriority.HIGH,
        status: IssueStatus.OPEN,
        createdBy: crewId,
      },
      {
        vesselId: vesselIds[1],
        category: 'Hull',
        description: 'Minor paint chipping on starboard side',
        priority: IssuePriority.LOW,
        status: IssueStatus.RESOLVED,
        createdBy: crewId,
      },
      {
        vesselId: vesselIds[2],
        category: 'Electrical',
        description: 'Generator maintenance required',
        priority: IssuePriority.MED,
        status: IssueStatus.OPEN,
        createdBy: null,
      },
      {
        vesselId: vesselIds[0],
        category: 'Communication',
        description: 'Radio system working properly after repair',
        priority: IssuePriority.LOW,
        status: IssueStatus.RESOLVED,
        createdBy: crewId,
      },
    ];

    for (const issue of issues) {
      const createdAt = new Date().toISOString();
      await db.run(
        'INSERT INTO issues (vesselId, category, description, priority, status, createdAt, createdBy) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
          issue.vesselId,
          issue.category,
          issue.description,
          issue.priority,
          issue.status,
          createdAt,
          issue.createdBy,
        ]
      );
    }

    console.log(`Created ${issues.length} issues`);

    console.log('\nSeed completed successfully!');
    console.log('\nTest credentials:');
    console.log('Admin: admin@fleet.com / admin123');
    console.log('Crew: crew@vessel.com / crew123');
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  } finally {
    await db.close();
  }
}

seed();
