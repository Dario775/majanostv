export interface Channel {
  id: string;
  name: string;
  urls: string[]; // Array de URLs alternativas
  category?: string;
  logo?: string;
  currentUrlIndex?: number; // Índice de la URL actual en uso
}

export interface ParsedM3U {
  channels: Channel[];
}

export interface ChannelWithFallback extends Channel {
  failedUrls: Set<string>; // URLs que han fallado
}
