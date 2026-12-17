import api from './client';
import type { Comment, Ticket, TicketChanges, TicketPage, TicketQuery } from '../types/ticket';

// "signal" lets the page cancel the request
export async function getTickets(query: TicketQuery, signal: AbortSignal) {
  const { data } = await api.get<TicketPage>('/tickets', { params: query, signal });
  return data;
}

export async function getTicket(id: string) {
  const { data } = await api.get<{ ticket: Ticket }>(`/tickets/${id}`);
  return data.ticket;
}

export async function createTicket(title: string, description: string) {
  const { data } = await api.post<{ ticket: Ticket }>('/tickets', { title, description });
  return data.ticket;
}

// Admins only
export async function updateTicket(id: string, changes: TicketChanges) {
  const { data } = await api.patch<{ ticket: Ticket }>(`/tickets/${id}`, changes);
  return data.ticket;
}

export async function getComments(ticketId: string) {
  const { data } = await api.get<{ comments: Comment[] }>(`/tickets/${ticketId}/comments`);
  return data.comments;
}

export async function addComment(ticketId: string, message: string) {
  const { data } = await api.post<{ comment: Comment }>(`/tickets/${ticketId}/comments`, {
    message,
  });
  return data.comment;
}
