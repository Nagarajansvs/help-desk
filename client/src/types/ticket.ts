// "as const" lets TypeScript build the types below from these lists
export const TICKET_STATUSES = ['Open', 'In Progress', 'Resolved'] as const;
export const TICKET_PRIORITIES = ['Low', 'Medium', 'High'] as const;

export type TicketStatus = (typeof TICKET_STATUSES)[number];
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];

export interface Ticket {
  _id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  createdBy: { _id: string; name: string; email: string } | null; // null = deleted user
  createdAt: string;
  updatedAt: string;
}

// One page of the ticket list
export interface TicketPage {
  tickets: Ticket[];
  page: number;
  totalPages: number;
  total: number; // all matching tickets, not only the ones on this page
}

export interface TicketQuery {
  search: string;
  status: TicketStatus | '';
  page: string;
}

export interface TicketChanges {
  status?: TicketStatus;
  priority?: TicketPriority;
}

export interface Comment {
  _id: string;
  message: string;
  author: { _id: string; name: string; role: 'user' | 'admin' } | null;
  createdAt: string;
}
