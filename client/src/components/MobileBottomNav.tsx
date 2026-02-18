import { Home, Tv, Search, Radio, User, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLocation } from 'wouter';

interface MobileBottomNavProps {
    activeTab: string;
    onTabChange: (tab: any) => void;
    className?: string;
}

export default function MobileBottomNav({ activeTab, onTabChange, className = "" }: MobileBottomNavProps) {
    const { isAdmin, signOut } = useAuth();
    const [location, setLocation] = useLocation();

    const handleSignOut = async () => {
        try {
            await signOut();
            setLocation('/login');
        } catch (error) {
            console.error('Error signing out:', error);
        }
    };

    const items = [
        { id: 'vitile', label: 'Inicio', icon: Home },
        { id: 'items', label: 'Contenido', icon: Tv },
        { id: 'search', label: 'Buscar', icon: Search },
        ...(isAdmin ? [{ id: 'admin', label: 'Admin', icon: ShieldCheck }] : []),
        { id: 'radio', label: 'Radio', icon: Radio },
        { id: 'profile', label: 'Perfil', icon: User },
        { id: 'logout', label: 'Salir', icon: LogOut },
    ];

    return (
        <div className={`lg:hidden fixed bottom-0 left-0 right-0 bg-background/90 backdrop-blur-2xl border-t border-white/5 flex items-stretch justify-around z-[100] px-1 shadow-[0_-4px_30px_rgba(0,0,0,0.6)] safe-bottom transition-all duration-300 ${className}`}
            style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 4px)' }}
        >
            {items.map((item) => {
                const Icon = item.icon;
                let isActive = activeTab === item.id;

                if (item.id === 'vitile' && (activeTab === 'movies' || activeTab === 'series')) {
                    isActive = true;
                }

                return (
                    <button
                        key={item.id}
                        onClick={() => {
                            if (item.id === 'admin') {
                                setLocation('/admin');
                            } else if (item.id === 'logout') {
                                handleSignOut();
                            } else {
                                onTabChange(item.id);
                            }
                        }}
                        className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 min-h-[50px] rounded-lg transition-all active:scale-90 relative ${isActive ? 'text-primary' : 'text-white/30 active:text-white/60'
                            }`}
                    >
                        {isActive && (
                            <div className="absolute top-0 w-8 h-0.5 bg-primary rounded-full" />
                        )}

                        {item.id === 'profile' ? (
                            <div className={`h-6 w-6 rounded-full overflow-hidden border-2 transition-colors ${isActive ? 'border-primary shadow-[0_0_8px_rgba(236,203,19,0.3)]' : 'border-white/10'}`}>
                                <img
                                    className="w-full h-full object-cover"
                                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCtvkr2FdSjB9q3HfyLvStmQzfWsjdrac9mM5e_EkFDNiXZuSqeI88ztpPuCqcJDlqlfCT4Sm3e7gKWOuaru7o5jgwYgwrvDVT2Kt-xmuuyOhMS4uRspBXkRgxVGe-CtAACrZK8YKdSGjMk_OIYZHqGeV31QYfNCm42b_0fifvdpSrwaMVO_7O-XuLZHMP2in94kLpVDrDQPVrDhvGAEEkPQ67wn9gB-u1q7-2wX2kAzHheLbwl6Syjo4Kjc1de6kYV4cUq6vCtTns"
                                    alt="Profile"
                                />
                            </div>
                        ) : (
                            <div className="relative">
                                <Icon className={`w-5 h-5 transition-all ${isActive ? 'stroke-[2.5px]' : 'stroke-[1.5px]'}`} />
                                {isActive && (
                                    <div className="absolute inset-0 bg-primary/20 blur-lg rounded-full" />
                                )}
                            </div>
                        )}
                        <span className={`text-[9px] font-bold tracking-tight transition-opacity ${isActive ? 'opacity-100' : 'opacity-60'}`}>
                            {item.label}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}
