import React from 'react';
import { Film, Tv, PlaySquare, Home } from 'lucide-react';

interface MobileTopTabsProps {
    activeTab: string;
    onTabChange: (tab: any) => void;
}

export default function MobileTopTabs({ activeTab, onTabChange }: MobileTopTabsProps) {
    const categories = [
        { id: 'vitile', label: 'Todo', icon: Home },
        { id: 'custom', label: 'TV', icon: Tv },
        { id: 'movies', label: 'Películas', icon: Film },
        { id: 'series', label: 'Series', icon: PlaySquare },
    ];

    return (
        <div className="lg:hidden flex items-center gap-2 px-4 py-3 overflow-x-auto hide-scrollbar sticky top-0 z-[40] bg-background/95 backdrop-blur-2xl border-b border-white/5">
            {categories.map((cat) => {
                const Icon = cat.icon;
                const isActive = activeTab === cat.id;

                return (
                    <button
                        key={cat.id}
                        onClick={() => onTabChange(cat.id)}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-full whitespace-nowrap transition-all border ${isActive
                            ? 'bg-primary text-background border-primary shadow-lg shadow-primary/20'
                            : 'bg-white/5 text-white/40 border-white/10'
                            }`}
                    >
                        <Icon className={`w-3.5 h-3.5 ${isActive ? 'stroke-[3px]' : 'stroke-[2px]'}`} />
                        <span className="text-[10px] font-black uppercase tracking-wider">{cat.label}</span>
                    </button>
                );
            })}
        </div>
    );
}
