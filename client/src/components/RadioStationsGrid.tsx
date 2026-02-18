import { Channel } from '@/lib/types';
import { Radio } from 'lucide-react';

interface RadioStationsGridProps {
    stations: Channel[];
    onSelect: (station: Channel) => void;
}

export default function RadioStationsGrid({ stations, onSelect }: RadioStationsGridProps) {
    const displayStations = stations.length > 0 ? stations : [
        { id: 'radio1', name: 'Jazz FM', category: 'Radio', urls: [], logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCsj4IYky1PBvdf1shwnf4SnRJA7mse-cnAZM-PTnf2Twbbtf9CUPDeoY6eagl1Ek-rCJ_s_Go-m45Z4nkpA9OanMDni50FyLbp2ptp9VLdvaPP6P0GHUdUi8tr6Rzped4wXlk3oSnD-dIaXNStR2IykhLbKqf9ZfUssKF4KehuIKgw5nlFkI6Wp8BryBsw5z9cu2OL93uN0FErxic5eXl1ZKNKhA1ehFf3O1LJT-zb5Sk0Luhx-Ex_YeKR3tJar9kVweqcUmi9DEs' },
        { id: 'radio2', name: 'Rock Radio', category: 'Radio', urls: [], logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBHAbeYZnYXFvqQ1op7NFLkk5dM3auj1Y03hGswEKF1hjjy1lazqt9X4cPsS1vKaK-DqoIcpBqbSXi680Ya63geqkIOcAplwMWWt0tjQyTgKXOXgBmO6C1npsBrON-AoHSyrvCPFm0jDCtU6ZImvO512Q9erzbsGQHsupnytLS53YgLUutBaX-6oH_m_mDkYK8FjFvegL9LSaE3VZwJdI59IvtC1siofdrg4He7lrf-y-DbJF9XSwCUOX1NnlFCy62vqy6YbgA8RYU' },
        { id: 'radio3', name: 'Chill Beats', category: 'Radio', urls: [], logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCkaL8qAjQsPSeTXRCpSO079m5CyAh3rz-qAeOhndWUvejwrtjZmVx1TT-gWj8BonvLKVS3n-NkQ008zFmyeO9FbK7MP1f8IGElEIzCaLDW2g1KhpJvTlxnEUPu1dg-r9m2szXEmUHptfRAxQRmGewCovQkD6QNkVNCvtYajrKdnIAmyJP2deHXPRnaGwhjUjtpkyniCSymfNmMr-v9hLhUAYY0DU9Od8kQNIBQPe1kgo100qIpYA_t_Muk0QV076FRYMJ2zOKxWTU' },
        { id: 'radio4', name: 'Pop Hitlist', category: 'Radio', urls: [], logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD-ENYfrR9tE5Xi2mfG_X2F6_4KDGJtfmxa-Ax9ZJxHM7SDR7176ujS98eEJg-5IVGxcTD3UJPLipmDGQn8kFNyXPdN20KqXmBpPqiroG93zwjqecORwxrUMHfU0kjkyPNO1lmgQqUjBQucE22cMn3eoRtIg4qJH12SlJlofN13Me1EOf746bbBWXpbweS7xNXpi7h_FG8ubDV7ui6M0cFFvXx4dCPtxz3jPP3fBdRNjMHJkHypceOsQnYExI3VTJqUKPatucjPa_g' },
        { id: 'radio5', name: 'Classic Aria', category: 'Radio', urls: [], logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBHG7oZQP-EuhKlGp8tf8y78Z0GRJGvqSkpK3YPKBwU-6S765pR-82yw8MFBM-mISVDTb1d2UkqifzFVkZvMdAaVtox8Flv_dtQYYHLGO5bBTeev0ofgtXVGA5fM3fhUORwdnwbzEBWfMIrcWAYKu3J4rBvzsZfhRoOC5534A4HpcO2w_2pScxH62CHiMhMt4IOlvC8TpjcI9gQMyijKRDk92MtOnnLgKABDIrVoClJq-Hzlkg_DqhgZXEZBtoQSU2QcDagyZnpoz0' },
        { id: 'radio6', name: 'World Talk', category: 'Radio', urls: [], logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBHxQ4QN6PQiekemxxoKwUtecVDdxpvLowJN2Awb_PpgZXtzx3dYUWZOakEXIvZQvRWP5PQctoc4pygoWzV-E6zcS2RwzcHvsOFAnAdZ5gk11kCH_4BFmBq4AA0yEOAa1dYwQRh8X1xgwEF4KNB7AFpOmMVVb7lJISu7C0Qc0zbFhPWu_Fh-YQ7ttIEldQjFPzUsq86MRhF0wgAzbFoirn4YR533I_0Vf-dE03wfHDKlxI_V7QQGhj083u68SQi6CyiWeHAflnTRbg' },
    ];

    return (
        <section className="space-y-3 md:space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-sm md:text-base 2xl:text-lg font-black flex items-center gap-1.5 md:gap-2 tracking-tight uppercase opacity-80">
                    <span className="w-1 h-3.5 md:h-4 2xl:h-5 bg-primary rounded-full"></span>
                    Top Radio Stations
                </h2>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-4 2xl:gap-6">
                {displayStations.map((station: any) => (
                    <div
                        key={station.id}
                        className="group cursor-pointer p-3 md:p-4 2xl:p-5 rounded-xl bg-white/3 border border-white/5 hover:bg-primary/5 hover:border-primary/20 focus-within:bg-primary/5 focus-within:border-primary/20 transition-all duration-300 flex flex-col items-center text-center"
                        onClick={() => onSelect(station)}
                        tabIndex={0}
                        onKeyDown={(e) => e.key === 'Enter' && onSelect(station)}
                        role="button"
                        aria-label={`Escuchar ${station.name}`}
                    >
                        <div className="w-14 h-14 md:w-16 md:h-16 2xl:w-20 2xl:h-20 rounded-full bg-slate-800/40 mb-2 md:mb-3 flex items-center justify-center border-2 border-white/5 group-hover:border-primary/40 group-focus-within:border-primary/40 transition-all overflow-hidden group-hover:shadow-[0_0_20px_rgba(236,203,19,0.15)]">
                            {station.logo ? (
                                <img className="w-full h-full object-cover" src={station.logo} alt={station.name} loading="lazy" />
                            ) : (
                                <Radio className="w-6 h-6 md:w-7 md:h-7 2xl:w-8 2xl:h-8 text-white/20 group-hover:text-primary/60 transition-colors" />
                            )}
                        </div>
                        <h4 className="font-bold text-white text-[10px] md:text-xs 2xl:text-sm group-hover:text-primary transition-colors truncate w-full">{station.name}</h4>
                        <p className="text-white/20 text-[8px] md:text-[9px] 2xl:text-[11px] font-medium">{station.category || 'Radio'}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}
