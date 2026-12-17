import api from './client';

export async function getHealth() {
  const { data } = await api.get<{ message: string }>('/health');
  return data;
}
