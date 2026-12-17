import api from './client';
import type { Comment, Ticket, TicketChanges } from '../types/ticket';

export async function getTickets() {
  const { data } = await api.get<{ tickets: Ticket[] }>('/tickets');
  return data.tickets;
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
