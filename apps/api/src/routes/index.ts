import type { Express } from 'express';
import usersRouter from './users';
import profilesRouter from './profiles';
import parentRouter from './parent';
import parentPinRouter from './parent-pin';

export function registerRoutes(app: Express) {
  app.use('/api/users', usersRouter);
  app.use('/api/profiles', profilesRouter);
  app.use('/api/parent', parentRouter);
  app.use('/api/parent-pin', parentPinRouter);
}
