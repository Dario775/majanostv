import { Channel } from '@/lib/types';

export function useSportsChannels() {
  const sportsChannels: Channel[] = [
    // ESPN Channels
    {
      id: 'espn_1',
      name: 'ESPN',
      category: 'Deportes',
      urls: [
        'http://201.230.121.186:8000/play/a0fi/index.m3u8',
        'http://38.250.127.17:9800/play/a05x/index.m3u8',
      ],
    },
    {
      id: 'espn_premium',
      name: 'ESPN Premium',
      category: 'Deportes',
      urls: [
        'http://38.250.127.17:9800/play/a05x/index.m3u8',
        'http://201.230.121.186:8000/play/a0fi/index.m3u8',
      ],
    },
    {
      id: 'espn_2',
      name: 'ESPN 2',
      category: 'Deportes',
      urls: [
        'http://38.250.127.17:9800/play/a08q/index.m3u8',
      ],
    },
    {
      id: 'espn_3',
      name: 'ESPN 3',
      category: 'Deportes',
      urls: [
        'http://201.230.121.186:8000/play/a0jg/index.m3u8',
      ],
    },
    {
      id: 'espn_4',
      name: 'ESPN 4',
      category: 'Deportes',
      urls: [
        'http://38.250.127.17:9800/play/a05l/index.m3u8',
      ],
    },
    {
      id: 'espn_5',
      name: 'ESPN 5',
      category: 'Deportes',
      urls: [
        'http://38.250.127.17:9800/play/a06f/index.m3u8',
      ],
    },
    {
      id: 'espn_6',
      name: 'ESPN 6',
      category: 'Deportes',
      urls: [
        'http://38.250.127.17:9800/play/a05n/index.m3u8',
      ],
    },
    {
      id: 'espn_7',
      name: 'ESPN 7',
      category: 'Deportes',
      urls: [
        'http://201.230.121.186:8000/play/a0dz/index.m3u8',
      ],
    },

    // TyC Sports
    {
      id: 'tyc_sports',
      name: 'TyC Sports',
      category: 'Deportes',
      urls: [
        'https://joy.nx-pc.edge-apps.net/hls/o5b6i-gacle-23i3p-oef1_1080p/index.m3u8',
        'http://38.250.127.17:9800/play/a06g/index.m3u8',
      ],
    },
    {
      id: 'tnt_sports_premium',
      name: 'TNT Sports Premium',
      category: 'Deportes',
      urls: [
        'http://38.250.127.17:9800/play/a06g/index.m3u8',
      ],
    },

    // DeporTV
    {
      id: 'deportv',
      name: 'DeporTV',
      category: 'Deportes',
      urls: [
        'https://live-01-02-deportv.vodgc.net/deportv/index.m3u8',
        'http://38.250.127.17:9800/play/a0am/index.m3u8',
      ],
    },
  ];

  return sportsChannels;
}
