
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import AdminLayout from '@/components/AdminLayout';
import AddContentModal from '@/components/AddContentModal';
import EditContentModal from '@/components/EditContentModal';
import VideoPlayer from '@/components/VideoPlayer';
import { Loader2, Plus, Trash2, Search, Film, Edit2, Play, X } from 'lucide-react';
import { toast } from 'sonner';

export default function MoviesPage() {
    const [content, setContent] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingItem, setEditingItem] = useState<any | null>(null);
    const [previewItem, setPreviewItem] = useState<any | null>(null);

    useEffect(() => {
        fetchContent();
    }, []);

    const fetchContent = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('content')
                .select('*')
                .eq('type', 'movie')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setContent(data || []);
        } catch (error) {
            console.error('Error fetching movies:', error);
            toast.error('Error al cargar películas');
        } finally {
            setLoading(false);
        }
    };

    const deleteItem = async (id: string) => {
        if (!confirm('¿Estás seguro de eliminar esta película?')) return;
        try {
            const { error } = await supabase.from('content').delete().eq('id', id);
            if (error) throw error;
            toast.success('Película eliminada');
            setContent(content.filter(item => item.id !== id));
        } catch (error) {
            console.error('Error deleting movie:', error);
            toast.error('Error al eliminar');
        }
    };

    const filteredContent = content.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.genre?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <AdminLayout>
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                        <Film className="text-primary" size={32} />
                        Gestión de Películas
                    </h2>
                    <p className="text-white/40 text-sm mt-1">Administra el catálogo global de películas (VOD).</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-primary text-background px-4 py-2.5 rounded-xl font-bold uppercase tracking-wider text-xs hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-lg shadow-primary/20"
                >
                    <Plus size={16} strokeWidth={3} />
                    Agregar Películas
                </button>
            </div>

            {/* Search Bar */}
            <div className="relative mb-6">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-white/30" />
                </div>
                <input
                    type="text"
                    placeholder="Buscar por título o género..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-white/5 border border-white/10 text-white text-sm rounded-xl pl-9 pr-4 py-3 w-full max-w-md focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-white/20"
                />
            </div>

            {/* Content Table */}
            <div className="bg-[#1a180a] border border-white/5 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b border-white/10 bg-white/[0.02]">
                                <th className="px-6 py-4 font-bold text-white/40 uppercase tracking-wider text-xs">Película</th>
                                <th className="px-6 py-4 font-bold text-white/40 uppercase tracking-wider text-xs">Género / Año</th>
                                <th className="px-6 py-4 font-bold text-white/40 uppercase tracking-wider text-xs">Duración</th>
                                <th className="px-6 py-4 font-bold text-white/40 uppercase tracking-wider text-xs text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-white/30">
                                        <div className="flex justify-center items-center gap-2">
                                            <Loader2 className="animate-spin" size={16} />
                                            Cargando películas...
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredContent.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-white/30 font-medium">
                                        No se encontraron películas.
                                    </td>
                                </tr>
                            ) : (
                                filteredContent.map((item) => (
                                    <tr key={item.id} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                {item.poster ? (
                                                    <img src={item.poster} alt={item.name} className="w-10 h-14 rounded-lg object-cover bg-black/20" />
                                                ) : (
                                                    <div className="w-10 h-14 rounded-lg bg-white/5 flex items-center justify-center">
                                                        <Film size={16} className="text-white/20" />
                                                    </div>
                                                )}
                                                <div>
                                                    <span className="font-bold text-white block">{item.name}</span>
                                                    <span className="text-[10px] text-white/20 font-mono uppercase tracking-widest">{item.id.split('-')[0]}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1">
                                                <span className="text-white text-xs">{item.genre || 'Varios'}</span>
                                                <span className="text-primary text-[10px] font-bold">{item.year || 'N/A'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-white/40 text-xs">{item.duration || '--'}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => setPreviewItem(item)}
                                                    className="p-2 rounded-lg bg-white/5 text-primary hover:bg-primary hover:text-background transition-colors"
                                                    title="Previsualizar"
                                                >
                                                    <Play size={16} fill="currentColor" />
                                                </button>
                                                <button
                                                    onClick={() => setEditingItem(item)}
                                                    className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                                                    title="Editar"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => deleteItem(item.id)}
                                                    className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                                                    title="Eliminar"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showAddModal && <AddContentModal type="movie" onClose={() => setShowAddModal(false)} onSuccess={fetchContent} />}
            {editingItem && <EditContentModal item={editingItem} onClose={() => setEditingItem(null)} onSuccess={fetchContent} />}
            {previewItem && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-black/95">
                    <div className="w-full max-w-4xl aspect-video bg-black rounded-3xl overflow-hidden relative border border-white/10 shadow-2xl">
                        <VideoPlayer urls={previewItem.urls} title={previewItem.name} />
                        <button
                            onClick={() => setPreviewItem(null)}
                            className="absolute top-6 right-6 z-[110] p-3 rounded-full bg-black/40 hover:bg-black/80 text-white backdrop-blur-md border border-white/10 transition-all hover:scale-110"
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
