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

  // Canales de Deportes - Reforzado con múltiples fuentes para máxima estabilidad
  'ESPN': [
    'https://g5.vxral-slo.transport.edge-access.net/a12/ngrp:espn-100056_all/playlist.m3u8?sense=true',
    'http://3.13.19.141/ESPN/master.m3u8',
    'https://live-edge12.telecentro.net.ar/live/smil:espn.smil/playlist.m3u8',
    'https://cv-hls.cvattv.com.ar/live/c6el/ESPN_AR/ESPN_AR.m3u8',
  ],
  'ESPN Premium': [
    'https://g5.vxral-slo.transport.edge-access.net/a12/ngrp:espn-premium-100056_all/playlist.m3u8?sense=true',
    'https://live-edge12.telecentro.net.ar/live/smil:espnpremium.smil/playlist.m3u8',
    'https://cv-hls.cvattv.com.ar/live/c6el/ESPN_PREMIUM/ESPN_PREMIUM.m3u8',
  ],
  'ESPN 2': [
    'https://g5.vxral-slo.transport.edge-access.net/a12/ngrp:espn2-100056_all/playlist.m3u8?sense=true',
    'http://3.13.19.141/ESPN2/master.m3u8',
    'https://live-edge12.telecentro.net.ar/live/smil:espn2.smil/playlist.m3u8',
    'https://cv-hls.cvattv.com.ar/live/c6el/ESPN2_AR/ESPN2_AR.m3u8',
  ],
  'ESPN 3': [
    'https://g5.vxral-slo.transport.edge-access.net/a12/ngrp:espn3-100056_all/playlist.m3u8?sense=true',
    'http://3.13.19.141/ESPN3/master.m3u8',
    'https://live-edge12.telecentro.net.ar/live/smil:espn3.smil/playlist.m3u8',
    'https://cv-hls.cvattv.com.ar/live/c6el/ESPN3_AR/ESPN3_AR.m3u8',
  ],
  'ESPN 4': [
    'https://g5.vxral-slo.transport.edge-access.net/a12/ngrp:espn4-100056_all/playlist.m3u8?sense=true',
    'http://3.13.19.141/ESPN4/master.m3u8',
    'https://cv-hls.cvattv.com.ar/live/c6el/ESPN4_AR/ESPN4_AR.m3u8',
  ],
  'ESPN 5': [
    'https://g5.vxral-slo.transport.edge-access.net/a12/ngrp:espn5-100056_all/playlist.m3u8?sense=true',
    'http://3.13.19.141/ESPN5/master.m3u8',
  ],
  'ESPN 6': [
    'https://g5.vxral-slo.transport.edge-access.net/a12/ngrp:espn6-100056_all/playlist.m3u8?sense=true',
    'http://3.13.19.141/ESPN6/master.m3u8',
  ],
  'ESPN 7': [
    'https://g5.vxral-slo.transport.edge-access.net/a12/ngrp:espn7-100056_all/playlist.m3u8?sense=true',
    'http://3.13.19.141/ESPN7/master.m3u8',
  ],
  'TyC Sports': [
    'http://3.13.19.141/TYC/master.m3u8',
    'https://live-edge12.telecentro.net.ar/live/smil:tyc.smil/playlist.m3u8',
    'https://joy.nx-pc.edge-apps.net/hls/o5b6i-gacle-23i3p-oef1_1080p/index.m3u8',
  ],
  'TNT Sports Premium': [
    'http://3.13.19.141/TNT/master.m3u8',
    'https://live-edge12.telecentro.net.ar/live/smil:tntsports.smil/playlist.m3u8',
  ],
  'Fox Sports': [
    'https://live-edge12.telecentro.net.ar/live/smil:fox1.smil/playlist.m3u8',
    'https://cv-hls.cvattv.com.ar/live/c6el/FOX_SPORTS/FOX_SPORTS.m3u8',
  ],
  'Fox Sports 2': [
    'https://live-edge12.telecentro.net.ar/live/smil:fox2.smil/playlist.m3u8',
    'https://cv-hls.cvattv.com.ar/live/c6el/FOX_SPORTS_2/FOX_SPORTS_2.m3u8',
  ],
  'Fox Sports 3': [
    'https://live-edge12.telecentro.net.ar/live/smil:fox3.smil/playlist.m3u8',
    'https://cv-hls.cvattv.com.ar/live/c6el/FOX_SPORTS_3/FOX_SPORTS_3.m3u8',
  ],
  'DSports': [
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
  'National Geographic': [
    'https://nationalgeographic.akamaized.net/hls/live/2010054/nationalgeographic/master.m3u8',
  ],
};

// Base de datos de logos para identificación visual
const CHANNEL_LOGOS: Record<string, string> = {
  // Canales Abiertos
  'Telefe': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Telefe_Logo.svg/1200px-Telefe_Logo.svg.png',
  'El Trece': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/El_Trece_Logo.svg/1024px-El_Trece_Logo.svg.png',
  'América TV': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Am%C3%A9rica_TV_Logo.svg/1200px-Am%C3%A9rica_TV_Logo.svg.png',
  'Canal 9': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Canal_9_Logo.svg/1200px-Canal_9_Logo.svg.png',
  'Canal 7': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/TV_P%C3%BAblica_Argentina_2024.svg/1024px-TV_P%C3%BAblica_Argentina_2024.svg.png',
  'TV Pública': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/TV_P%C3%BAblica_Argentina_2024.svg/1024px-TV_P%C3%BAblica_Argentina_2024.svg.png',

  // Noticias
  'TN': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/TN_Logo.svg/1200px-TN_Logo.svg.png',
  'Todo Noticias': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/TN_Logo.svg/1200px-TN_Logo.svg.png',
  'C5N': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Logo_C5N.svg/1280px-Logo_C5N.svg.png',
  'LN+': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Logo_La_Naci%C3%B3n_%2B.svg/1200px-Logo_La_Naci%C3%B3n_%2B.svg.png',
  'La Nación +': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Logo_La_Naci%C3%B3n_%2B.svg/1200px-Logo_La_Naci%C3%B3n_%2B.svg.png',
  'A24': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Logo_A24.svg/1200px-Logo_A24.svg.png',
  'Crónica TV': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Cronica_TV_Logo.svg/1200px-Cronica_TV_Logo.svg.png',
  'Canal 26': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Canal_26_Logo.svg/1200px-Canal_26_Logo.svg.png',

  // Deportes
  'ESPN': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/ESPN_wordmark.svg/1280px-ESPN_wordmark.svg.png',
  'ESPN 2': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/ESPN2_wordmark.svg/1280px-ESPN2_wordmark.svg.png',
  'ESPN 3': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/ESPN3_wordmark.svg/1280px-ESPN3_wordmark.svg.png',
  'ESPN 4': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/ESPN_4_logo.svg/1280px-ESPN_4_logo.svg.png',
  'ESPN Premium': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/ESPN_Premium_Logo.svg/1280px-ESPN_Premium_Logo.svg.png',
  'TyC Sports': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/TyC_Sports_Logo.svg/1200px-TyC_Sports_Logo.svg.png',
  'Fox Sports': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Fox_Sports_logo.svg/1200px-Fox_Sports_logo.svg.png',
  'Fox Sports 2': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Fox_Sports_2_logo.svg/1280px-Fox_Sports_2_logo.svg.png',
  'Fox Sports 3': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Fox_Sports_3_logo.svg/1280px-Fox_Sports_3_logo.svg.png',
  'TNT Sports': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Logo_TNT_Sports.svg/1200px-Logo_TNT_Sports.svg.png',
  'TNT Sports Premium': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Logo_TNT_Sports.svg/1200px-Logo_TNT_Sports.svg.png',
  'DSports': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Dsports-logo.png/1200px-Dsports-logo.png',

  // Infantiles
  'Cartoon Network': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/Cartoon_Network_2010_logo.svg/1200px-Cartoon_Network_2010_logo.svg.png',
  'Disney Channel': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/Disney_Channel_logo.svg/1200px-Disney_Channel_logo.svg.png',
  'Nickelodeon': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Nickelodeon_2023_logo.svg/1200px-Nickelodeon_2023_logo.svg.png',
  'Nick Jr.': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Nick_Jr_2023_logo.svg/1200px-Nick_Jr_2023_logo.svg.png',

  // Cine y Series
  'HBO': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/HBO_logo.svg/1200px-HBO_logo.svg.png',
  'Cinemax': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Cinemax_logo_2011.svg/1200px-Cinemax_logo_2011.svg.png',
  'TNT': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/TNT_2016_logo.svg/1200px-TNT_2016_logo.svg.png',
  'Warner Channel': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Warner_Channel_Logo_2022.svg/1280px-Warner_Channel_Logo_2022.svg.png',
  'Universal TV': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Universal_TV_Logo.svg/1200px-Universal_TV_Logo.svg.png',
  'AXN': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/AXN_logo.svg/1200px-AXN_logo.svg.png',
  'Paramount Network': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Paramount_Network-Logo.svg/1200px-Paramount_Network-Logo.svg.png',
  'Star Channel': 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Logo_STAR_Channel.svg/1200px-Logo_STAR_Channel.svg.png',
  'Sony Channel': 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Sony_Channel_logo.svg/1200px-Sony_Channel_logo.svg.png',

  // Variedades
  'National Geographic': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/National_Geographic_logo.svg/1200px-National_Geographic_logo.svg.png',
  'Nativa': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Logo_Nativa_V%26H.png/800px-Logo_Nativa_V%26H.png',
  'Discovery Channel': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Discovery_Channel_Logo.svg/1200px-Discovery_Channel_Logo.svg.png',
  'History': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/History_Logo.svg/1200px-History_Logo.svg.png',
  'Animal Planet': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Animal_Planet_2018.svg/1200px-Animal_Planet_2018.svg.png',
  'E! Entertainment': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/E%21_Logo.svg/1200px-E%21_Logo.svg.png',
  'MTV': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/66/MTV_logo_2021.svg/1200px-MTV_logo_2021.svg.png',
};

// Embed URLs de embed.ksdjugfsddeports.com para canales deportivos (iframe)
// Embed URLs de embed.ksdjugfsddeports.com para canales deportivos (iframe directo)
const EMBED_URLS: Record<string, string> = {
  'ESPN': 'https://embed.ksdjugfsddeports.com/embed/espn.html',
  'ESPN Premium': 'https://embed.ksdjugfsddeports.com/embed/espnpremiumargentina.html',
  'ESPN 2': 'https://embed.ksdjugfsddeports.com/embed/espn2.html',
  'ESPN 3': 'https://embed.ksdjugfsddeports.com/embed/espn3.html',
  'ESPN 4': 'https://embed.ksdjugfsddeports.com/embed/espn4.html',
  'TyC Sports': 'https://embed.ksdjugfsddeports.com/embed/tycsports.html',
  'TNT Sports Premium': 'https://embed.ksdjugfsddeports.com/embed/tntsports.html',
  'Fox Sports': 'https://embed.ksdjugfsddeports.com/embed/foxsports.html',
  'Fox Sports 2': 'https://embed.ksdjugfsddeports.com/embed/foxsports2.html',
  'Fox Sports 3': 'https://embed.ksdjugfsddeports.com/embed/foxsports3.html',
  'Fox Sports Premium': 'https://embed.ksdjugfsddeports.com/embed/foxsportspremium.html',
  'DSports': 'https://embed.ksdjugfsddeports.com/embed/directvsports.html',
  'DirecTV Sports': 'https://embed.ksdjugfsddeports.com/embed/directvsports.html',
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
      // Intentar extraer el nombre buscando la última coma
      const nameMatch = trimmed.match(/,(.+)$/);
      const name = nameMatch ? nameMatch[1].trim() : 'Sin nombre';

      // Extraer grupo
      const groupMatch = trimmed.match(/group-title="([^"]+)"/);
      const category = groupMatch ? groupMatch[1] : undefined;

      // Intentar múltiples variantes de logo (tvg-logo, logo, icon)
      const logoMatch = trimmed.match(/(?:tvg-logo|logo|icon)="([^"]+)"/i);
      const logo = logoMatch ? logoMatch[1] : undefined;

      currentChannel = {
        name,
        category,
        logo,
        urls: [],
      };
    } else if (trimmed && !trimmed.startsWith('#') && currentChannel) {
      if (!currentChannel.urls) {
        currentChannel.urls = [];
      }
      currentChannel.urls.push(trimmed);

      const name = currentChannel.name || 'Sin nombre';

      channels.push({
        id: `channel-${channels.length}`,
        name,
        urls: currentChannel.urls,
        category: currentChannel.category,
        logo: currentChannel.logo,
        currentUrlIndex: 0,
      });
      currentChannel = null;
    }
  }

  return channels;
}

function enrichChannelsWithAlternatives(channels: Channel[]): Channel[] {
  const result = [...channels];
  const existingNames = new Set(channels.map(ch => ch.name));

  // 1. Enriquecer existentes y asignar logos de la base de datos si no tienen o para mejorar calidad
  const enriched = result.map((channel) => {
    const alternatives = CHANNEL_ALTERNATIVES[channel.name];
    const embedUrl = EMBED_URLS[channel.name];
    const databaseLogo = CHANNEL_LOGOS[channel.name];

    let updatedChannel = { ...channel };

    // Asignar logo de la BD si existe (suelen ser de mejor calidad)
    if (databaseLogo) {
      updatedChannel.logo = databaseLogo;
    }

    if (alternatives || embedUrl) {
      const allUrls = alternatives ? Array.from(new Set([...channel.urls, ...alternatives])) : channel.urls;
      updatedChannel = { ...updatedChannel, urls: allUrls, ...(embedUrl ? { embedUrl } : {}) };
    }

    return updatedChannel;
  });

  // 2. Agregar canales que faltan (especialmente los de deportes nuevos)
  Object.keys(CHANNEL_ALTERNATIVES).forEach(name => {
    if (!existingNames.has(name)) {
      const sportsChannels = [
        'ESPN', 'ESPN 2', 'ESPN 3', 'ESPN 4', 'ESPN 5', 'ESPN 6', 'ESPN 7',
        'ESPN Premium', 'TyC Sports', 'TNT Sports Premium', 'Fox Sports',
        'Fox Sports 2', 'Fox Sports 3', 'DSports'
      ];

      if (sportsChannels.includes(name)) {
        enriched.push({
          id: `extra-${name.toLowerCase().replace(/\s+/g, '-')}`,
          name: name,
          urls: CHANNEL_ALTERNATIVES[name],
          category: 'Deportes',
          logo: CHANNEL_LOGOS[name], // Usar logo de la base de datos
          currentUrlIndex: 0,
          ...(EMBED_URLS[name] ? { embedUrl: EMBED_URLS[name] } : {})
        });
      }
    }
  });

  return enriched;
}
