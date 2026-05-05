import type { Express } from 'express';
import usersRouter from './users';
import profilesRouter from './profiles';
import parentRouter from './parent';
import parentPinRouter from './parent-pin';
import { dashboardEQRouter } from './dashboardEQ';
import questionSetsRouter from './questionSets';
import eqQuestionsRouter from './eq-questions';

export function registerRoutes(app: Express) {
  app.use('/api/users', usersRouter);
  app.use('/api/profiles', profilesRouter);
  app.use('/api/parent', parentRouter);
  app.use('/api/parent-pin', parentPinRouter);
  app.use('/api/v1/dashboard', dashboardEQRouter);
  app.use('/api/v1/question-sets', questionSetsRouter);
  app.use('/api/v1/eq-questions', eqQuestionsRouter);
}
