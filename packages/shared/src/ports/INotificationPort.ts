// packages/shared/src/ports/INotificationPort.ts
// Port: Notifications

export interface NotificationPayload {
  readonly recipientId: string;
  readonly title: string;
  readonly body: string;
  readonly type: 'push' | 'in-app' | 'email';
  readonly data?: Record<string, unknown>;
}

export interface INotificationPort {
  send(notification: NotificationPayload): Promise<void>;
  schedule(notification: NotificationPayload, at: Date): Promise<void>;
}

