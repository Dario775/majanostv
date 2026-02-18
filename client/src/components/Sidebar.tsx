import { Home, Tv, Film, PlaySquare, Radio, Crown, User, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLocation } from 'wouter';

interface SidebarProps {
    activeTab: string;
    onTabChange: (tab: any) => void;
}

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
    const { isAdmin, signOut, user } = useAuth();
    const [location, setLocation] = useLocation();

    const handleSignOut = async () => {
        try {
            await signOut();
            setLocation('/login');
        } catch (error) {
            console.error('Error signing out:', error);
        }
    };

    const menuItems = [
        { id: 'vitile', label: 'Inicio', icon: Home },
        { id: 'custom', label: 'TV en Vivo', icon: Tv },
        { id: 'movies', label: 'Películas', icon: Film },
        { id: 'series', label: 'Series', icon: PlaySquare },
        { id: 'radio', label: 'Radio', icon: Radio },
    ];

    return (
        <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 2xl:w-72 glass-panel z-50 border-r border-primary/10 transition-all duration-300">
            <div className="flex flex-col h-full p-4 lg:p-6 2xl:p-8">
                {/* Logo/Profile Area */}
                <div className="flex items-center gap-3 2xl:gap-4 mb-10 2xl:mb-12 overflow-hidden">
                    <div className="h-10 w-10 2xl:h-12 2xl:w-12 rounded-full bg-primary flex items-center justify-center text-background shrink-0 shadow-lg shadow-primary/30">
                        <Tv className="w-6 h-6 2xl:w-7 2xl:h-7 stroke-[3px]" />
                    </div>
                    <div className="min-w-0">
                        <h1 className="text-white font-black text-xl 2xl:text-2xl leading-tight truncate tracking-tighter">PREMIUM</h1>
                        <p className="text-primary text-[10px] 2xl:text-[11px] font-black tracking-[0.2em] uppercase opacity-80">GOLD MEMBER</p>
                    </div>
                </div>

                {/* Nav Links */}
                <nav className="flex flex-col gap-2 2xl:gap-3 flex-grow">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <button
                                key={item.id}
                                onClick={() => onTabChange(item.id)}
                                className={`flex items-center gap-4 px-3 py-3.5 2xl:px-4 2xl:py-4 rounded-xl transition-all group relative overflow-hidden ${activeTab === item.id
                                    ? 'bg-primary text-background shadow-lg shadow-primary/20'
                                    : 'text-white/40 hover:text-white hover:bg-white/10 focus-visible:text-white focus-visible:bg-white/10'
                                    }`}
                            >
                                <Icon className={`w-6 h-6 2xl:w-7 2xl:h-7 shrink-0 ${activeTab === item.id ? 'stroke-[2.5px]' : 'stroke-[2px]'}`} />
                                <span className="uppercase tracking-widest text-xs 2xl:text-sm font-black truncate">
                                    {item.label}
                                </span>
                                {activeTab === item.id && (
                                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/30 rounded-l-full" />
                                )}
                            </button>
                        );
                    })}

                    {isAdmin && (
                        <button
                            onClick={() => setLocation('/admin')}
                            className={`flex items-center gap-4 px-3 py-3.5 2xl:px-4 2xl:py-4 rounded-xl transition-all group relative overflow-hidden mt-4 border border-purple-500/20 bg-purple-500/5 text-purple-400 hover:bg-purple-500/10 hover:border-purple-500/40`}
                        >
                            <ShieldCheck className="w-6 h-6 2xl:w-7 2xl:h-7 shrink-0 stroke-[2px]" />
                            <span className="uppercase tracking-widest text-xs 2xl:text-sm font-black truncate">
                                Superadmin
                            </span>
                        </button>
                    )}
                </nav>

                {/* Profile/Settings Bottom */}
                <div className="flex flex-col gap-4 mt-auto">
                    <button className="hidden lg:flex items-center justify-center gap-2 bg-primary/10 border border-primary/20 text-primary py-3.5 2xl:py-4 rounded-xl text-[10px] 2xl:text-xs font-black hover:bg-primary hover:text-background focus-visible:bg-primary focus-visible:text-background transition-all uppercase tracking-[0.15em]">
                        <Crown className="w-4 h-4 2xl:w-5 2xl:h-5" />
                        Upgrade to 4K
                    </button>

                    <div className="flex items-center gap-4 px-3 py-3 rounded-xl text-white/40 border border-white/5 bg-white/5 shadow-inner">
                        <div className="h-9 w-9 2xl:h-10 2xl:w-10 rounded-full bg-slate-800 overflow-hidden shrink-0 border-2 border-white/10 shadow-inner">
                            <img
                                className="w-full h-full object-cover"
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBCUFYaaQTAGcg6MIPNwoH7hZe1eg_taBBgsm1pV0OgpoTvcdUovJpspVH0-Yv5FaThkSzIp9paBowE80UI9G4-jLBZiqFVNd1t8gtOQVDnJjwDMnZERp59YeFSEIQiGtsK5uaDaLHNdLwPwFPozYdlX2-oFI87QngX4wyWOE59sh3Qxv7K-EPqI9Cr4_AHS2emK_QDvjK3XNe6HDQ7bciWzysnBoWl9OM7lFfZtyYcIRx7mqhnkk7ZtQgYD8ZeCNv621Cmqe3gmd0"
                                alt="Profile"
                            />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="font-black text-xs 2xl:text-sm uppercase tracking-wider truncate text-white">Usuario</p>
                            <p className="text-[10px] 2xl:text-[11px] opacity-50 truncate">{user?.email}</p>
                        </div>
                        <button
                            onClick={handleSignOut}
                            className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all hover:scale-110 active:scale-95"
                            title="Cerrar Sesión"
                        >
                            <LogOut size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </aside>
    );
}
