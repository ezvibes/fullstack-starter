import type { StatusResponse } from '@starter/contracts';
export async function getStatus(signal?: AbortSignal): Promise<StatusResponse> {
  const response = await fetch('/api/v1/status', { signal });
  if (!response.ok) throw new Error('API returned HTTP ' + response.status);
  return response.json() as Promise<StatusResponse>;
}
