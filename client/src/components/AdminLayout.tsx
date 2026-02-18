
import { Power, UserPlus, Users, Tv, Film, PlaySquare, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLocation } from 'wouter';

interface AdminLayoutProps {
    children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
    const { signOut, user } = useAuth();
    const [location, setLocation] = useLocation();

    const handleSignOut = async () => {
        await signOut();
        setLocation('/login');
    };

    return (
        <div className="flex h-screen bg-[#0a0a05] text-white">
            {/* Sidebar */}
            <aside className="w-64 border-r border-white/5 bg-[#1a180a] flex flex-col z-20">
                <div className="p-6 border-b border-white/5">
                    <h1 className="text-xl font-black tracking-tight text-white mb-1">STITCH ADMIN</h1>
                    <p className="text-[10px] text-primary uppercase tracking-widest font-bold">Panel de Control</p>
                </div>

                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                    <div className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2 px-3 mt-4">Gestión</div>
                    <button
                        onClick={() => setLocation('/admin')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${location === '/admin' ? 'bg-primary/10 text-primary font-medium' : 'text-white/50 hover:text-white hover:bg-white/5'}`}
                    >
                        <Users size={18} />
                        <span>Usuarios</span>
                    </button>

                    <div className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2 px-3 mt-6">Contenido</div>
                    <button
                        onClick={() => setLocation('/admin/channels')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${location === '/admin/channels' ? 'bg-primary/10 text-primary font-medium' : 'text-white/50 hover:text-white hover:bg-white/5'}`}
                    >
                        <Tv size={18} />
                        <span>Canales</span>
                    </button>
                    <button
                        onClick={() => setLocation('/admin/movies')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${location === '/admin/movies' ? 'bg-primary/10 text-primary font-medium' : 'text-white/50 hover:text-white hover:bg-white/5'}`}
                    >
                        <Film size={18} />
                        <span>Películas</span>
                    </button>
                    <button
                        onClick={() => setLocation('/admin/series')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${location === '/admin/series' ? 'bg-primary/10 text-primary font-medium' : 'text-white/50 hover:text-white hover:bg-white/5'}`}
                    >
                        <PlaySquare size={18} />
                        <span>Series</span>
                    </button>

                </nav>

                <div className="p-4 border-t border-white/5 bg-[#141208]">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs border border-primary/20">
                            AD
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">{user?.email}</p>
                            <p className="text-[10px] text-white/40 uppercase tracking-wider">Superadmin</p>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={() => setLocation('/')}
                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold uppercase tracking-wide transition-colors"
                        >
                            <ArrowLeft size={14} />
                            Volver
                        </button>
                        <button
                            onClick={handleSignOut}
                            className="px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                            title="Cerrar Sesión"
                        >
                            <Power size={18} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 bg-[#0a0a05] relative">
                <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px] pointer-events-none" />
                <div className="flex-1 overflow-y-auto p-8 relative z-10 custom-scrollbar">
                    {children}
                </div>
            </main>
        </div>
    );
}
