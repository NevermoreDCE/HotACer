import type { InvocationContext } from '@azure/functions';

export interface AuditEvent {
  action: 'create' | 'update' | 'delete';
  resource: string;
  resourceId: string;
  userId: string;
  details?: Record<string, unknown>;
}

export function logAuditEvent(context: InvocationContext, event: AuditEvent): void {
  context.log('Audit event', {
    ...event,
    timestamp: new Date().toISOString(),
  });
}
