import express from 'express';
import { db } from '../db/database';
import { authenticate, requireRole } from '../middleware/auth';
import { UserRole, Issue, IssuePriority, IssueStatus } from '../types';
import { z } from 'zod';

const router = express.Router();

const createIssueSchema = z.object({
  vesselId: z.number().int().positive(),
  category: z.string().min(1),
  description: z.string().min(1),
  priority: z.enum(['Low', 'Med', 'High']),
});

const updateIssueSchema = z.object({
  status: z.enum(['Open', 'Resolved']).optional(),
  priority: z.enum(['Low', 'Med', 'High']).optional(),
});

// Get issues - Crew sees their own, Admin sees all
router.get('/', authenticate, async (req, res) => {
  try {
    if (req.user?.role === UserRole.FLEET_ADMIN) {
      const issues = await db.all<Issue>(
        'SELECT * FROM issues ORDER BY createdAt DESC'
      );
      return res.json(issues);
    } else {
      // Crew member - only their issues
      const issues = await db.all<Issue>(
        'SELECT * FROM issues WHERE createdBy = ? ORDER BY createdAt DESC',
        [req.user!.userId]
      );
      return res.json(issues);
    }
  } catch (error) {
    console.error('Error fetching issues:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single issue
router.get('/:id', authenticate, async (req, res) => {
  try {
    const issue = await db.get<Issue>('SELECT * FROM issues WHERE id = ?', [req.params.id]);
    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    // Check access
    if (req.user?.role === UserRole.CREW_MEMBER && issue.createdBy !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(issue);
  } catch (error) {
    console.error('Error fetching issue:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create issue - Crew only
router.post('/', authenticate, requireRole([UserRole.CREW_MEMBER]), async (req, res) => {
  try {
    const data = createIssueSchema.parse(req.body);

    // Verify crew member has access to this vessel
    const assignment = await db.get(
      'SELECT * FROM user_vessel_assignments WHERE userId = ? AND vesselId = ?',
      [req.user!.userId, data.vesselId]
    );
    if (!assignment) {
      return res.status(403).json({ error: 'You are not assigned to this vessel' });
    }

    // Verify vessel exists
    const vessel = await db.get('SELECT * FROM vessels WHERE id = ?', [data.vesselId]);
    if (!vessel) {
      return res.status(404).json({ error: 'Vessel not found' });
    }

    const createdAt = new Date().toISOString();
    const result = await db.run(
      'INSERT INTO issues (vesselId, category, description, priority, status, createdAt, createdBy) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [data.vesselId, data.category, data.description, data.priority, 'Open', createdAt, req.user!.userId]
    );

    const issue = await db.get<Issue>('SELECT * FROM issues WHERE id = ?', [result.lastID]);
    res.status(201).json(issue);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    console.error('Error creating issue:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update issue - Admin only (can update status)
router.put('/:id', authenticate, requireRole([UserRole.FLEET_ADMIN]), async (req, res) => {
  try {
    const data = updateIssueSchema.parse(req.body);
    const issue = await db.get<Issue>('SELECT * FROM issues WHERE id = ?', [req.params.id]);
    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (data.status !== undefined) {
      updates.push('status = ?');
      values.push(data.status);
    }
    if (data.priority !== undefined) {
      updates.push('priority = ?');
      values.push(data.priority);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(req.params.id);
    await db.run(
      `UPDATE issues SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    const updatedIssue = await db.get<Issue>('SELECT * FROM issues WHERE id = ?', [req.params.id]);
    res.json(updatedIssue);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    console.error('Error updating issue:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get issues for a specific vessel
router.get('/vessel/:vesselId', authenticate, async (req, res) => {
  try {
    const vesselId = parseInt(req.params.vesselId);
    
    // Check access
    if (req.user?.role === UserRole.CREW_MEMBER) {
      const assignment = await db.get(
        'SELECT * FROM user_vessel_assignments WHERE userId = ? AND vesselId = ?',
        [req.user.userId, vesselId]
      );
      if (!assignment) {
        return res.status(403).json({ error: 'Access denied' });
      }
    }

    const issues = await db.all<Issue>(
      'SELECT * FROM issues WHERE vesselId = ? ORDER BY createdAt DESC',
      [vesselId]
    );
    res.json(issues);
  } catch (error) {
    console.error('Error fetching vessel issues:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
