/** Public wire types; keep persistence entities and secrets server-side. */
export interface StatusResponse {
  service: string;
  apiVersion: '1';
  database: 'connected';
}
