import express from 'express';
import { db } from '../db/database';
import { authenticate, requireRole } from '../middleware/auth';
import { UserRole, Vessel } from '../types';

const router = express.Router();

// Maintenance scan endpoint - Admin only
router.post('/scan', authenticate, requireRole([UserRole.FLEET_ADMIN]), async (req, res) => {
  try {
    const vessels = await db.all<Vessel>('SELECT * FROM vessels WHERE status = ?', ['Active']);
    
    const scanResults = [];
    const now = new Date();

    for (const vessel of vessels) {
      const lastInspection = new Date(vessel.lastInspectionDate);
      const daysSinceInspection = Math.floor((now.getTime() - lastInspection.getTime()) / (1000 * 60 * 60 * 24));
      
      const openIssues = await db.get<{ count: number }>(
        'SELECT COUNT(*) as count FROM issues WHERE vesselId = ? AND status = ?',
        [vessel.id, 'Open']
      );
      const openIssueCount = openIssues?.count || 0;

      // Flag vessels that need attention
      const needsAttention = daysSinceInspection > 365 || openIssueCount > 5;

      scanResults.push({
        vesselId: vessel.id,
        vesselName: vessel.name,
        imo: vessel.imo,
        daysSinceInspection,
        openIssueCount,
        needsAttention,
        recommendation: needsAttention
          ? 'Schedule inspection and review open issues'
          : 'Vessel is in good condition',
      });
    }

    res.json({
      message: 'Maintenance scan completed',
      scannedVessels: vessels.length,
      results: scanResults,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error running maintenance scan:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
