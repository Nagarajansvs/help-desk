import api from './client';
import type { DashboardCounts } from '../types/dashboard';

export async function getDashboard() {
  const { data } = await api.get<DashboardCounts>('/dashboard');
  return data;
}
