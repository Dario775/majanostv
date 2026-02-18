import { Channel } from '@/lib/types';

// Embed URLs directos para máxima compatibilidad en móviles
const STABLE_EMBED_URLS: Record<string, string> = {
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
  'DSports': 'https://embed.ksdjugfsddeports.com/embed/directvsports.html',
};

export function useSportsChannels() {
  const sportsChannels: Channel[] = [
    {
      id: 'espn_1',
      name: 'ESPN',
      category: 'Deportes',
      urls: [
        'http://201.230.121.186:8000/play/a0fi/index.m3u8',
        'https://g5.vxral-slo.transport.edge-access.net/a12/ngrp:espn-100056_all/playlist.m3u8?sense=true'
      ],
      embedUrl: STABLE_EMBED_URLS['ESPN'],
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/ESPN_wordmark.svg/1280px-ESPN_wordmark.svg.png'
    },
    {
      id: 'espn_premium',
      name: 'ESPN Premium',
      category: 'Deportes',
      urls: [
        'https://g5.vxral-slo.transport.edge-access.net/a12/ngrp:espn-premium-100056_all/playlist.m3u8?sense=true',
        'http://38.250.127.17:9800/play/a05x/index.m3u8'
      ],
      embedUrl: STABLE_EMBED_URLS['ESPN Premium'],
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/ESPN_Premium_Logo.svg/1280px-ESPN_Premium_Logo.svg.png'
    },
    {
      id: 'espn_2',
      name: 'ESPN 2',
      category: 'Deportes',
      urls: [
        'https://g5.vxral-slo.transport.edge-access.net/a12/ngrp:espn2-100056_all/playlist.m3u8?sense=true',
        'http://38.250.127.17:9800/play/a08q/index.m3u8'
      ],
      embedUrl: STABLE_EMBED_URLS['ESPN 2'],
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/ESPN2_wordmark.svg/1280px-ESPN2_wordmark.svg.png'
    },
    {
      id: 'espn_3',
      name: 'ESPN 3',
      category: 'Deportes',
      urls: [
        'https://g5.vxral-slo.transport.edge-access.net/a12/ngrp:espn3-100056_all/playlist.m3u8?sense=true',
        'http://201.230.121.186:8000/play/a0jg/index.m3u8'
      ],
      embedUrl: STABLE_EMBED_URLS['ESPN 3'],
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/ESPN3_wordmark.svg/1280px-ESPN3_wordmark.svg.png'
    },
    {
      id: 'espn_4',
      name: 'ESPN 4',
      category: 'Deportes',
      urls: [
        'https://g5.vxral-slo.transport.edge-access.net/a12/ngrp:espn4-100056_all/playlist.m3u8?sense=true',
        'http://38.250.127.17:9800/play/a05l/index.m3u8'
      ],
      embedUrl: STABLE_EMBED_URLS['ESPN 4'],
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/ESPN_4_logo.svg/1280px-ESPN_4_logo.svg.png'
    },
    {
      id: 'tyc_sports',
      name: 'TyC Sports',
      category: 'Deportes',
      urls: [
        'https://joy.nx-pc.edge-apps.net/hls/o5b6i-gacle-23i3p-oef1_1080p/index.m3u8',
        'http://38.250.127.17:9800/play/a06g/index.m3u8'
      ],
      embedUrl: STABLE_EMBED_URLS['TyC Sports'],
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/TyC_Sports_Logo.svg/1200px-TyC_Sports_Logo.svg.png'
    },
    {
      id: 'tnt_sports_premium',
      name: 'TNT Sports Premium',
      category: 'Deportes',
      urls: [
        'http://38.250.127.17:9800/play/a06g/index.m3u8',
        'https://live-edge12.telecentro.net.ar/live/smil:tntsports.smil/playlist.m3u8'
      ],
      embedUrl: STABLE_EMBED_URLS['TNT Sports Premium'],
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Logo_TNT_Sports.svg/1200px-Logo_TNT_Sports.svg.png'
    },
    {
      id: 'fox_sports',
      name: 'Fox Sports',
      category: 'Deportes',
      urls: ['https://live-edge12.telecentro.net.ar/live/smil:fox1.smil/playlist.m3u8'],
      embedUrl: STABLE_EMBED_URLS['Fox Sports'],
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Fox_Sports_logo.svg/1200px-Fox_Sports_logo.svg.png'
    },
    {
      id: 'dsports',
      name: 'DSports',
      category: 'Deportes',
      urls: ['https://directvsports.akamaized.net/hls/live/2010068/directvsports/master.m3u8'],
      embedUrl: STABLE_EMBED_URLS['DSports'],
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Dsports-logo.png/1200px-Dsports-logo.png'
    }
  ];

  return sportsChannels;
}
