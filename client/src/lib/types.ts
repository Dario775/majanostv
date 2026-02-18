export interface Channel {
  id: string;
  name: string;
  urls: string[]; // Array de URLs alternativas
  category?: string;
  logo?: string;
  currentUrlIndex?: number; // Índice de la URL actual en uso
  embedUrl?: string; // URL de embed para canales que usan iframe (deportes)
}

export interface ParsedM3U {
  channels: Channel[];
}

export interface ChannelWithFallback extends Channel {
  failedUrls: Set<string>; // URLs que han fallado
}

export interface VODItem extends Channel {
  type: 'movie' | 'series';
  year?: number;
  genre?: string;
  description?: string;
  duration?: string;
  poster?: string;
}
