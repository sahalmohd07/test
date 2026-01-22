import express from 'express';
import { db } from '../db/database';
import { authenticate, requireRole } from '../middleware/auth';
import { UserRole, Vessel, VesselStatus } from '../types';
import { z } from 'zod';

const router = express.Router();

const vesselSchema = z.object({
  name: z.string().min(1),
  imo: z.string().min(1),
  flag: z.string().min(1),
  type: z.string().min(1),
  status: z.enum(['Active', 'Inactive', 'Maintenance']),
  lastInspectionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

// Get vessels - Admin sees all, Crew sees assigned
router.get('/', authenticate, async (req, res) => {
  try {
    if (req.user?.role === UserRole.FLEET_ADMIN) {
      const vessels = await db.all<Vessel>('SELECT * FROM vessels ORDER BY name');
      const vesselsWithIssueCounts = await Promise.all(
        vessels.map(async (vessel) => {
          const openIssues = await db.get<{ count: number }>(
            'SELECT COUNT(*) as count FROM issues WHERE vesselId = ? AND status = ?',
            [vessel.id, 'Open']
          );
          return {
            ...vessel,
            openIssueCount: openIssues?.count || 0,
          };
        })
      );
      return res.json(vesselsWithIssueCounts);
    } else {
      // Crew member - only assigned vessels
      const assignedVessels = await db.all<Vessel>(
        `SELECT v.* FROM vessels v
         INNER JOIN user_vessel_assignments uva ON v.id = uva.vesselId
         WHERE uva.userId = ?
         ORDER BY v.name`,
        [req.user!.userId]
      );
      const vesselsWithIssueCounts = await Promise.all(
        assignedVessels.map(async (vessel) => {
          const openIssues = await db.get<{ count: number }>(
            'SELECT COUNT(*) as count FROM issues WHERE vesselId = ? AND status = ?',
            [vessel.id, 'Open']
          );
          return {
            ...vessel,
            openIssueCount: openIssues?.count || 0,
          };
        })
      );
      return res.json(vesselsWithIssueCounts);
    }
  } catch (error) {
    console.error('Error fetching vessels:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single vessel
router.get('/:id', authenticate, async (req, res) => {
  try {
    const vessel = await db.get<Vessel>('SELECT * FROM vessels WHERE id = ?', [req.params.id]);
    if (!vessel) {
      return res.status(404).json({ error: 'Vessel not found' });
    }

    // Check if crew member has access
    if (req.user?.role === UserRole.CREW_MEMBER) {
      const assignment = await db.get(
        'SELECT * FROM user_vessel_assignments WHERE userId = ? AND vesselId = ?',
        [req.user.userId, vessel.id]
      );
      if (!assignment) {
        return res.status(403).json({ error: 'Access denied' });
      }
    }

    res.json(vessel);
  } catch (error) {
    console.error('Error fetching vessel:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create vessel - Admin only
router.post('/', authenticate, requireRole([UserRole.FLEET_ADMIN]), async (req, res) => {
  try {
    const data = vesselSchema.parse(req.body);
    const result = await db.run(
      'INSERT INTO vessels (name, imo, flag, type, status, lastInspectionDate) VALUES (?, ?, ?, ?, ?, ?)',
      [data.name, data.imo, data.flag, data.type, data.status, data.lastInspectionDate]
    );
    const vessel = await db.get<Vessel>('SELECT * FROM vessels WHERE id = ?', [result.lastID]);
    res.status(201).json(vessel);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    if (error instanceof Error && error.message.includes('UNIQUE constraint')) {
      return res.status(400).json({ error: 'IMO number already exists' });
    }
    console.error('Error creating vessel:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update vessel - Admin only
router.put('/:id', authenticate, requireRole([UserRole.FLEET_ADMIN]), async (req, res) => {
  try {
    const data = vesselSchema.parse(req.body);
    await db.run(
      'UPDATE vessels SET name = ?, imo = ?, flag = ?, type = ?, status = ?, lastInspectionDate = ? WHERE id = ?',
      [data.name, data.imo, data.flag, data.type, data.status, data.lastInspectionDate, req.params.id]
    );
    const vessel = await db.get<Vessel>('SELECT * FROM vessels WHERE id = ?', [req.params.id]);
    if (!vessel) {
      return res.status(404).json({ error: 'Vessel not found' });
    }
    res.json(vessel);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    console.error('Error updating vessel:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete vessel - Admin only
router.delete('/:id', authenticate, requireRole([UserRole.FLEET_ADMIN]), async (req, res) => {
  try {
    const result = await db.run('DELETE FROM vessels WHERE id = ?', [req.params.id]);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Vessel not found' });
    }
    res.json({ message: 'Vessel deleted successfully' });
  } catch (error) {
    console.error('Error deleting vessel:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
