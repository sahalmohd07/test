import { db } from '../db/database';
import fs from 'fs';
import path from 'path';

async function exportToCsv() {
  try {
    // Initialize tables
    await db.initializeTables();

    // Create exports directory if it doesn't exist
    const exportsDir = path.join(__dirname, '../../exports');
    if (!fs.existsSync(exportsDir)) {
      fs.mkdirSync(exportsDir, { recursive: true });
    }
    // Export users
    const users = await db.all('SELECT id, email, role FROM users');
    const usersCsv = [
      'id,email,role',
      ...users.map((u: any) => `${u.id},${u.email},${u.role}`),
    ].join('\n');
    fs.writeFileSync(path.join(__dirname, '../../exports/users.csv'), usersCsv);

    // Export vessels
    const vessels = await db.all('SELECT * FROM vessels');
    const vesselsCsv = [
      'id,name,imo,flag,type,status,lastInspectionDate',
      ...vessels.map((v: any) =>
        `${v.id},${v.name},${v.imo},${v.flag},${v.type},${v.status},${v.lastInspectionDate}`
      ),
    ].join('\n');
    fs.writeFileSync(path.join(__dirname, '../../exports/vessels.csv'), vesselsCsv);

    // Export issues
    const issues = await db.all('SELECT * FROM issues');
    const issuesCsv = [
      'id,vesselId,category,description,priority,status,createdAt,createdBy',
      ...issues.map((i: any) =>
        `${i.id},${i.vesselId},"${i.category}","${i.description}",${i.priority},${i.status},${i.createdAt},${i.createdBy || ''}`
      ),
    ].join('\n');
    fs.writeFileSync(path.join(__dirname, '../../exports/issues.csv'), issuesCsv);

    // Export assignments
    const assignments = await db.all('SELECT * FROM user_vessel_assignments');
    const assignmentsCsv = [
      'userId,vesselId',
      ...assignments.map((a: any) => `${a.userId},${a.vesselId}`),
    ].join('\n');
    fs.writeFileSync(path.join(__dirname, '../../exports/assignments.csv'), assignmentsCsv);

    console.log('CSV files exported to backend/exports/');
  } catch (error) {
    console.error('Export error:', error);
  } finally {
    await db.close();
  }
}

exportToCsv();
