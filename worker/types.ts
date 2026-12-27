export interface AssetFetcher {
  fetch(input: Request | URL | string, init?: RequestInit): Promise<Response>;
}

export interface Env {
  ASSETS: AssetFetcher;
  CONTACT_FROM: string;
  CONTACT_TO: string;
  RESEND_API_KEY?: string;
}
