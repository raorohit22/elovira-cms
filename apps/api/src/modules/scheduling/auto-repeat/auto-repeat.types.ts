export type AutoRepeatFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';

export interface AutoRepeatRule {
  id: string;
  tenantId: string;
  entityType: string;
  referenceId: string;
  frequency: AutoRepeatFrequency;
  startDate: string;
  endDate?: string | null;
  nextExecutionDate: string;
  autoSubmit: boolean;
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED';
  totalExecutions: number;
  createdAt: string;
}
