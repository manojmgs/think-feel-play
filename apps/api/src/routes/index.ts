import type { Express } from 'express';
import usersRouter from './users';
import profilesRouter from './profiles';
import parentRouter from './parent';
import parentPinRouter from './parent-pin';
import { dashboardEQRouter } from './dashboardEQ';
import questionSetsRouter from './questionSets';
import eqQuestionsRouter from './eq-questions';
// Sprint 5
import billingRouter from './billing';
// Sprint 6
import schoolsRouter from './schools';
// Sprint 7
import orgsRouter from './orgs';
// Sprint 8
import adminRouter from './admin';

export function registerRoutes(app: Express) {
  app.use('/api/users', usersRouter);
  app.use('/api/profiles', profilesRouter);
  app.use('/api/parent', parentRouter);
  app.use('/api/parent-pin', parentPinRouter);
  app.use('/api/v1/dashboard', dashboardEQRouter);
  app.use('/api/v1/question-sets', questionSetsRouter);
  app.use('/api/v1/eq-questions', eqQuestionsRouter);
  // Sprint 5 — Stripe billing
  app.use('/api/v1/billing', billingRouter);
  // Sprint 6 — School admin
  app.use('/api/v1/schools', schoolsRouter);
  // Sprint 7 — Org admin
  app.use('/api/v1/orgs', orgsRouter);
  // Sprint 8 — SystemAdmin panel
  app.use('/api/v1/admin', adminRouter);
}
