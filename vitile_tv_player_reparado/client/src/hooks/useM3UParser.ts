import { useEffect, useState } from 'react';
import { Channel } from '@/lib/types';

// Base de datos de canales con múltiples URLs alternativas
const CHANNEL_ALTERNATIVES: Record<string, string[]> = {
  // Canales de Noticias
  'A24': [
    'https://live-edge12.telecentro.net.ar/live/smil:a24.smil/playlist.m3u8',
    'https://a24.akamaized.net/hls/live/2010098/a24/master.m3u8',
  ],
  'TN': [
    'https://live-edge12.telecentro.net.ar/live/smil:tn.smil/playlist.m3u8',
    'https://tn.akamaized.net/hls/live/2010097/tn/master.m3u8',
  ],
  'C5N': [
    'https://live-edge12.telecentro.net.ar/live/smil:c5n.smil/playlist.m3u8',
    'https://c5n.akamaized.net/hls/live/2010096/c5n/master.m3u8',
  ],
  'Crónica TV': [
    'https://live-edge12.telecentro.net.ar/live/smil:cronica.smil/playlist.m3u8',
    'https://cronica.akamaized.net/hls/live/2010095/cronica/master.m3u8',
  ],
  'Todo Noticias': [
    'https://live-edge12.telecentro.net.ar/live/smil:todonoticias.smil/playlist.m3u8',
    'https://todonoticias.akamaized.net/hls/live/2010094/todonoticias/master.m3u8',
  ],
  'La Nación +': [
    'https://live-edge12.telecentro.net.ar/live/smil:lanacion.smil/playlist.m3u8',
  ],
  'Infobae': [
    'https://live-edge12.telecentro.net.ar/live/smil:infobae.smil/playlist.m3u8',
  ],
  
  // Canales Abiertos
  'América TV': [
    'https://live-edge12.telecentro.net.ar/live/smil:america.smil/playlist.m3u8',
    'https://america.akamaized.net/hls/live/2010093/america/master.m3u8',
  ],
  'Telefe': [
    'https://live-edge12.telecentro.net.ar/live/smil:telefe.smil/playlist.m3u8',
    'https://telefe.akamaized.net/hls/live/2010092/telefe/master.m3u8',
  ],
  'El Trece': [
    'https://live-edge12.telecentro.net.ar/live/smil:eltrece.smil/playlist.m3u8',
    'https://eltrece.akamaized.net/hls/live/2010091/eltrece/master.m3u8',
  ],
  'Canal 9': [
    'https://live-edge12.telecentro.net.ar/live/smil:canal9.smil/playlist.m3u8',
    'https://canal9.akamaized.net/hls/live/2010090/canal9/master.m3u8',
  ],
  
  // Canales Públicos
  'Encuentro': [
    'https://live-edge12.telecentro.net.ar/live/smil:encuentro.smil/playlist.m3u8',
    'https://encuentro.akamaized.net/hls/live/2010089/encuentro/master.m3u8',
  ],
  'Artear': [
    'https://live-edge12.telecentro.net.ar/live/smil:artear.smil/playlist.m3u8',
    'https://artear.akamaized.net/hls/live/2010088/artear/master.m3u8',
  ],
  'Quiero': [
    'https://live-edge12.telecentro.net.ar/live/smil:quiero.smil/playlist.m3u8',
    'https://quiero.akamaized.net/hls/live/2010087/quiero/master.m3u8',
  ],
  'Volver': [
    'https://live-edge12.telecentro.net.ar/live/smil:volver.smil/playlist.m3u8',
    'https://volver.akamaized.net/hls/live/2010086/volver/master.m3u8',
  ],
  
  // Canales Premium
  'HBO': [
    'https://hbo.akamaized.net/hls/live/2010085/hbo/master.m3u8',
  ],
  'HBO 2': [
    'https://hbo2.akamaized.net/hls/live/2010084/hbo2/master.m3u8',
  ],
  'HBO Family': [
    'https://hbofamily.akamaized.net/hls/live/2010083/hbofamily/master.m3u8',
  ],
  'HBO Plus': [
    'https://hboplus.akamaized.net/hls/live/2010082/hboplus/master.m3u8',
  ],
  'Cinemax': [
    'https://cinemax.akamaized.net/hls/live/2010081/cinemax/master.m3u8',
  ],
  'TNT': [
    'https://tnt.akamaized.net/hls/live/2010080/tnt/master.m3u8',
  ],
  'Warner': [
    'https://warner.akamaized.net/hls/live/2010079/warner/master.m3u8',
  ],
  'Universal': [
    'https://universal.akamaized.net/hls/live/2010078/universal/master.m3u8',
  ],
  'FX': [
    'https://fx.akamaized.net/hls/live/2010077/fx/master.m3u8',
  ],
  'Sony': [
    'https://sony.akamaized.net/hls/live/2010076/sony/master.m3u8',
  ],
  'AXN': [
    'https://axn.akamaized.net/hls/live/2010075/axn/master.m3u8',
  ],
  'Paramount': [
    'https://paramount.akamaized.net/hls/live/2010074/paramount/master.m3u8',
  ],
  
  // Canales de Deportes
  'ESPN': [
    'http://201.230.121.186:8000/play/a0fi/index.m3u8',
    'http://38.250.127.17:9800/play/a05x/index.m3u8',
  ],
  'ESPN Premium': [
    'http://38.250.127.17:9800/play/a05x/index.m3u8',
    'http://201.230.121.186:8000/play/a0fi/index.m3u8',
  ],
  'ESPN 2': [
    'http://38.250.127.17:9800/play/a08q/index.m3u8',
  ],
  'ESPN 3': [
    'http://201.230.121.186:8000/play/a0jg/index.m3u8',
  ],
  'ESPN 4': [
    'http://38.250.127.17:9800/play/a05l/index.m3u8',
  ],
  'ESPN 5': [
    'http://38.250.127.17:9800/play/a06f/index.m3u8',
  ],
  'ESPN 6': [
    'http://38.250.127.17:9800/play/a05n/index.m3u8',
  ],
  'ESPN 7': [
    'http://201.230.121.186:8000/play/a0dz/index.m3u8',
  ],
  'TyC Sports': [
    'https://joy.nx-pc.edge-apps.net/hls/o5b6i-gacle-23i3p-oef1_1080p/index.m3u8',
    'http://38.250.127.17:9800/play/a06g/index.m3u8',
  ],
  'TNT Sports Premium': [
    'http://38.250.127.17:9800/play/a06g/index.m3u8',
  ],
  'DeporTV': [
    'https://live-01-02-deportv.vodgc.net/deportv/index.m3u8',
    'http://38.250.127.17:9800/play/a0am/index.m3u8',
  ],
  'Fox Sports': [
    'https://foxsports.akamaized.net/hls/live/2010070/foxsports/master.m3u8',
  ],
  'Directv Sports': [
    'https://directvsports.akamaized.net/hls/live/2010068/directvsports/master.m3u8',
  ],
  'Gol TV': [
    'https://goltv.akamaized.net/hls/live/2010067/goltv/master.m3u8',
  ],
  'Win Sports': [
    'https://winsports.akamaized.net/hls/live/2010066/winsports/master.m3u8',
  ],
  
  // Canales de Entretenimiento
  'Cartoon Network': [
    'https://cartoonnetwork.akamaized.net/hls/live/2010065/cartoonnetwork/master.m3u8',
  ],
  'Disney Channel': [
    'https://disneychannel.akamaized.net/hls/live/2010064/disneychannel/master.m3u8',
  ],
  'Nickelodeon': [
    'https://nickelodeon.akamaized.net/hls/live/2010063/nickelodeon/master.m3u8',
  ],
  'MTV': [
    'https://mtv.akamaized.net/hls/live/2010062/mtv/master.m3u8',
  ],
  'VH1': [
    'https://vh1.akamaized.net/hls/live/2010061/vh1/master.m3u8',
  ],
  'Comedy Central': [
    'https://comedycentral.akamaized.net/hls/live/2010060/comedycentral/master.m3u8',
  ],
  'E!': [
    'https://e.akamaized.net/hls/live/2010059/e/master.m3u8',
  ],
  'TLC': [
    'https://tlc.akamaized.net/hls/live/2010058/tlc/master.m3u8',
  ],
  'Discovery Channel': [
    'https://discoverychannel.akamaized.net/hls/live/2010057/discoverychannel/master.m3u8',
  ],
  'Animal Planet': [
    'https://animalplanet.akamaized.net/hls/live/2010056/animalplanet/master.m3u8',
  ],
  'History Channel': [
    'https://historychannel.akamaized.net/hls/live/2010055/historychannel/master.m3u8',
  ],
  'National Geographic': [
    'https://nationalgeographic.akamaized.net/hls/live/2010054/nationalgeographic/master.m3u8',
  ],
};

export function useM3UParser(url: string): { channels: Channel[]; loading: boolean; error: string | null } {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAndParse = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Error al descargar la lista: ${response.statusText}`);
        }

        const text = await response.text();
        const parsedChannels = parseM3U(text);
        
        // Enriquecer canales con alternativas
        const enrichedChannels = enrichChannelsWithAlternatives(parsedChannels);
        setChannels(enrichedChannels);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error desconocido');
        setChannels([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAndParse();
  }, [url]);

  return { channels, loading, error };
}

function parseM3U(content: string): Channel[] {
  const lines = content.split('\n');
  const channels: Channel[] = [];
  let currentChannel: Partial<Channel> | null = null;

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || (trimmed.startsWith('#') && !trimmed.startsWith('#EXTINF'))) {
      continue;
    }

    if (trimmed.startsWith('#EXTINF')) {
      if (currentChannel && currentChannel.urls && currentChannel.urls.length > 0) {
        channels.push({
          id: `channel-${channels.length}`,
          name: currentChannel.name || 'Sin nombre',
          urls: currentChannel.urls,
          category: currentChannel.category,
          currentUrlIndex: 0,
        });
      }

      const match = trimmed.match(/,(.+)$/);
      const name = match ? match[1].trim() : 'Sin nombre';

      const groupMatch = trimmed.match(/group-title="([^"]+)"/);
      const category = groupMatch ? groupMatch[1] : undefined;

      currentChannel = {
        name,
        category,
        urls: [],
      };
    } else if (trimmed && !trimmed.startsWith('#') && currentChannel) {
      if (!currentChannel.urls) {
        currentChannel.urls = [];
      }
      currentChannel.urls.push(trimmed);
    }
  }

  if (currentChannel && currentChannel.urls && currentChannel.urls.length > 0) {
    channels.push({
      id: `channel-${channels.length}`,
      name: currentChannel.name || 'Sin nombre',
      urls: currentChannel.urls,
      category: currentChannel.category,
      currentUrlIndex: 0,
    });
  }

  return channels;
}

function enrichChannelsWithAlternatives(channels: Channel[]): Channel[] {
  return channels.map((channel) => {
    const alternatives = CHANNEL_ALTERNATIVES[channel.name];
    
    if (alternatives) {
      // Combinar URLs existentes con alternativas
      const allUrls = Array.from(new Set([...channel.urls, ...alternatives]));
      return {
        ...channel,
        urls: allUrls,
      };
    }
    
    return channel;
  });
}
