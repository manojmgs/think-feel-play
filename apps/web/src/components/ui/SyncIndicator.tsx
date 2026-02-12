/**
 * SyncIndicator - Shows cloud sync status to users
 *
 * Displays a subtle indicator showing:
 * - Syncing: Cloud with spinner
 * - Success: Cloud with checkmark
 * - Error: Cloud with X
 * - Idle: Hidden or subtle cloud icon
 */

import { Cloud, Check, Loader2, AlertCircle } from 'lucide-react';
import { SyncStatus } from '@/hooks/useCloudSync';
import { cn } from '@/lib/utils';

interface SyncIndicatorProps {
  status: SyncStatus;
  lastSyncedAt: Date | null;
  className?: string;
  showLabel?: boolean;
}

const statusConfig = {
  idle: {
    icon: Cloud,
    color: 'text-gray-400',
    label: 'Offline',
  },
  syncing: {
    icon: Loader2,
    color: 'text-blue-500',
    label: 'Syncing...',
    animate: true,
  },
  success: {
    icon: Check,
    color: 'text-green-500',
    label: 'Synced',
  },
  error: {
    icon: AlertCircle,
    color: 'text-red-500',
    label: 'Sync failed',
  },
};

const formatLastSync = (date: Date | null): string => {
  if (!date) return '';

  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return date.toLocaleDateString();
};

export const SyncIndicator = ({
  status,
  lastSyncedAt,
  className,
  showLabel = false,
}: SyncIndicatorProps) => {
  const config = statusConfig[status];

  // Don't show in idle state unless explicitly requested
  if (status === 'idle' && !showLabel) {
    return null;
  }

  return (
    <div
      className={cn(
        'flex items-center gap-1.5 text-sm',
        className
      )}
      title={`${config.label}${lastSyncedAt ? ` - Last sync: ${formatLastSync(lastSyncedAt)}` : ''}`}
    >
      <div className="relative">
        <Cloud className={cn('w-4 h-4', config.color)} />
        {status === 'syncing' && (
          <Loader2 className="w-2.5 h-2.5 absolute -bottom-0.5 -right-0.5 text-blue-500 animate-spin" />
        )}
        {status === 'success' && (
          <Check className="w-2.5 h-2.5 absolute -bottom-0.5 -right-0.5 text-green-500" />
        )}
        {status === 'error' && (
          <AlertCircle className="w-2.5 h-2.5 absolute -bottom-0.5 -right-0.5 text-red-500" />
        )}
      </div>

      {showLabel && (
        <span className={cn('text-xs', config.color)}>
          {config.label}
          {status === 'success' && lastSyncedAt && (
            <span className="text-gray-400 ml-1">
              ({formatLastSync(lastSyncedAt)})
            </span>
          )}
        </span>
      )}
    </div>
  );
};

/**
 * Compact sync indicator for use in headers/toolbars
 */
export const CompactSyncIndicator = ({
  status,
  className,
}: Omit<SyncIndicatorProps, 'showLabel' | 'lastSyncedAt'>) => {
  // Only show when syncing or error
  if (status === 'idle' || status === 'success') {
    return null;
  }

  const config = statusConfig[status];

  const Icon = config.icon;

  return (
    <div
      className={cn('flex items-center', className)}
      title={config.label}
    >
      <Icon
        className={cn(
          'w-4 h-4',
          config.color,
          status === 'syncing' && 'animate-spin'
        )}
      />
    </div>
  );
};

export default SyncIndicator;

