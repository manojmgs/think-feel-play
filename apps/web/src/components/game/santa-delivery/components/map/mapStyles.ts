/**
 * Santa's Delivery — edge presentation helpers (colour + stroke width).
 *
 * Pure presentational mapping extracted from SantaMap. Route membership is now
 * shown by the animated PlannedRouteTrace overlay, so terrain colour is the
 * base layer and only the actively-tapped edge gets a yellow highlight.
 */
import type { PathType } from '../../types';
import { SANTA_THEME } from '../../types';

export const getPathColor = (type: PathType, isSelected: boolean): string => {
  if (isSelected) return '#fbbf24'; // tapped-edge highlight
  switch (type) {
    case 'clear':
      return SANTA_THEME.pathClear;
    case 'snowy':
      return SANTA_THEME.pathSnowy;
    case 'icy':
      return SANTA_THEME.pathIcy;
    case 'toll':
      return SANTA_THEME.pathToll;
    case 'blocked':
      return SANTA_THEME.pathBlocked;
    default:
      return '#9ca3af';
  }
};

export const getPathStrokeWidth = (type: PathType, isSelected: boolean): number => {
  if (isSelected) return 10;
  if (type === 'blocked') return 6;
  return 8;
};
