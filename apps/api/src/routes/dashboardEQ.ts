/**
 * EQ Dashboard Route — Parent-facing EQ progress summary
 *
 * GET /api/v1/dashboard/:profileId/eq
 *
 * Returns:
 *   - subskill coverage (which of 10 sub-skills practiced this week)
 *   - quality trend (avgQualityRank week-over-week)
 *   - reflection moments (constructive gate exits last 7 days)
 *   - band journey (current teaching band + promotion/demotion history)
 *   - wow moments (triggered positive milestones for parent)
 *
 * Auth: parent JWT required (req.user.uid must be parent of profileId).
 *
 * TODO:
 *  1. Create EQDashboardService (apps/api/src/application/services/EQDashboardService.ts)
 *  2. Add TOKENS.EQDashboardService to tokens.ts
 *  3. Register in bootstrap.ts with SequelizeBandProgressStore injected
 *  4. Wire into app.ts: app.use('/api/v1/dashboard', dashboardEQRouter)
 */

import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { ServiceContainer } from '@pequemente/shared/di/ServiceContainer';
import { TOKENS } from '../tokens';
import type { EQDashboardService } from '../application/services/EQDashboardService';

const router = Router();

/**
 * GET /api/v1/dashboard/:profileId/eq
 * Returns EQ growth summary for parent dashboard.
 */
router.get('/:profileId/eq', asyncHandler(async (req: Request, res: Response) => {
  const profileId = String(req.params['profileId']);
  const daysParam = req.query['days'];
  const days = typeof daysParam === 'string' ? (parseInt(daysParam, 10) || 7) : 7;

  // Auth guard: parent must own this profile
  // TODO: const isOwner = await profileOwnershipGuard(req.user?.uid, profileId);
  // TODO: if (!isOwner) { res.status(403).json({ error: 'Forbidden' }); return; }

  const service = ServiceContainer.resolve<EQDashboardService>(TOKENS.EQDashboardService);
  const summary = await service.getSummary(profileId, days);
  res.json(summary);
}));

export { router as dashboardEQRouter };

// ── Expected response shape (for frontend contract) ──────────────────────────
//
// {
//   profileId: string,
//   period: { from: number, to: number },
//   subskillCoverage: {
//     subSkillId: string,
//     practicedThisPeriod: boolean,
//     lastPracticedAt: number | null,
//     avgQualityRank: number,
//   }[],
//   qualityTrend: {
//     weekLabel: string,
//     avgQualityRank: number,
//   }[],
//   reflectionMoments: {
//     count: number,
//     constructiveExits: number,
//     lastAt: number | null,
//   },
//   bandJourney: {
//     currentTeachingBand: string,   // NEVER shown directly to parent in raw form
//     promotions: { at: number, from: string, to: string, message: string }[],
//     demotions: { at: number, from: string, to: string, message: string }[],
//   },
//   wowMoments: {
//     type: 'new_subskill' | 'quality_leap' | 'promoted' | 'streak',
//     message: string,  // localised, positive, parent-facing
//   }[],
// }

