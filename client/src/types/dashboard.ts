import type { TicketPriority, TicketStatus } from './ticket';

export interface DashboardCounts {
  total: number;
  byStatus: Record<TicketStatus, number>;
  byPriority: Record<TicketPriority, number>;
}
