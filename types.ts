export interface ScrapeResult {
  url: string;
  timestamp: number;
  content: string;
  status: number;
  contentLength: number;
}

export interface ScrapeError {
  message: string;
  code?: string;
}

export enum ScraperStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}