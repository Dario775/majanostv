
import { useState, useRef, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/lib/supabaseClient';
import { Loader2, X, Plus, Link, FileText, Upload, Trash2, Play, Edit2, Search, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import VideoPlayer from '@/components/VideoPlayer';

const contentSchema = z.object({
    name: z.string().min(1, 'Nombre es requerido'),
    urls: z.string().min(1, 'Al menos una URL es requerida'),
    category: z.string().optional(),
    logo: z.string().optional(),
    poster: z.string().optional(),
    description: z.string().optional(),
    genre: z.string().optional(),
    year: z.string().optional(),
    duration: z.string().optional(),
});

type ContentForm = z.infer<typeof contentSchema>;

interface AddContentModalProps {
    type: 'channel' | 'movie' | 'series';
    onClose: () => void;
    onSuccess: () => void;
}

interface ParsedItem {
    id?: string;
    originalIndex?: number;
    name: string;
    category?: string;
    logo?: string;
    type: 'channel' | 'movie' | 'series';
    urls: string[];
}

export default function AddContentModal({ type, onClose, onSuccess }: AddContentModalProps) {
    const [method, setMethod] = useState<'manual' | 'm3u_url' | 'm3u_file'>('manual');
    const [m3uUrl, setM3uUrl] = useState('');
    const [isImporting, setIsImporting] = useState(false);
    const [previewItems, setPreviewItems] = useState<ParsedItem[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedForPreview, setSelectedForPreview] = useState<ParsedItem | null>(null);
    const [editingItem, setEditingItem] = useState<ParsedItem | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { register, handleSubmit, formState: { errors, isSubmitting }, reset, setValue } = useForm<ContentForm>({
        resolver: zodResolver(contentSchema),
    });

    const onSubmitManual = async (data: ContentForm) => {
        try {
            const { error } = await supabase.from('content').insert([{
                ...data,
                type,
                urls: data.urls.split('\n').filter(u => u.trim() !== ''),
                year: data.year ? parseInt(data.year) : null,
                is_active: true
            }]);

            if (error) throw error;
            toast.success('Contenido agregado correctamente');
            onSuccess();
            onClose();
        } catch (error: any) {
            console.error('Error:', error);
            toast.error(error.message || 'Error al agregar contenido');
        }
    };

    const parseM3U = (content: string) => {
        const lines = content.replace(/\r/g, '').split('\n');
        const items: ParsedItem[] = [];
        let currentItem: any = null;

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();

            if (line.startsWith('#EXTINF')) {
                const nameMatch = line.match(/,(.+)$/);
                const name = nameMatch ? nameMatch[1].trim() : 'Sin nombre';

                const groupMatch = line.match(/group-title="([^"]+)"/);
                const category = groupMatch ? groupMatch[1] : undefined;

                const logoMatch = line.match(/tvg-logo="([^"]+)"/);
                const logo = logoMatch ? logoMatch[1] : undefined;

                currentItem = { name, category, logo, type, urls: [], originalIndex: items.length };

                let j = i + 1;
                while (j < lines.length) {
                    const nextLine = lines[j].trim();
                    if (!nextLine) { j++; continue; }
                    if (nextLine.startsWith('#')) {
                        j++;
                        continue;
                    }
                    currentItem.urls.push(nextLine);
                    items.push({ ...currentItem });
                    currentItem = null;
                    i = j;
                    break;
                }
            }
        }
        return items;
    };

    const handleM3UUrlImport = async () => {
        if (!m3uUrl) return;
        setIsImporting(true);

        const proxies = [
            (url: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
            (url: string) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
            (url: string) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`
        ];

        let content = '';
        let success = false;

        for (const getProxyUrl of proxies) {
            try {
                const urlToFetch = getProxyUrl(m3uUrl);
                const response = await fetch(urlToFetch);
                if (response.ok) {
                    content = await response.text();
                    if (content.trim().length > 0) {
                        success = true;
                        break;
                    }
                }
            } catch (e: any) { continue; }
        }

        if (!success) {
            setIsImporting(false);
            toast.error('No se pudo descargar la lista. Prueba bajando el archivo .m3u y subiéndolo manualmente.');
            return;
        }

        try {
            const items = parseM3U(content);
            if (items.length === 0) throw new Error('No se encontraron items válidos.');
            setPreviewItems(items);
            toast.success(`${items.length} items encontrados para revisar`);
        } catch (error: any) {
            toast.error(error.message || 'Error al procesar M3U');
        } finally {
            setIsImporting(false);
        }
    };

    const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsImporting(true);
        try {
            const content = await file.text();
            const items = parseM3U(content);
            if (items.length === 0) throw new Error('No se encontraron items válidos.');
            setPreviewItems(items);
            toast.success(`${items.length} items encontrados para revisar`);
        } catch (error: any) {
            toast.error(error.message || 'Error al procesar archivo');
        } finally {
            setIsImporting(false);
        }
    };

    const handleSaveAllReview = async () => {
        if (previewItems.length === 0) return;
        setIsImporting(true);
        try {
            const BATCH_SIZE = 50;
            for (let i = 0; i < previewItems.length; i += BATCH_SIZE) {
                const batch = previewItems.slice(i, i + BATCH_SIZE).map(item => ({
                    name: item.name,
                    category: item.category,
                    logo: item.logo,
                    type: item.type,
                    urls: item.urls,
                    is_active: true
                }));
                const { error } = await supabase.from('content').insert(batch);
                if (error) throw error;
            }
            toast.success(`${previewItems.length} items guardados correctamente`);
            onSuccess();
            onClose();
        } catch (error: any) {
            toast.error(error.message || 'Error al guardar contenido');
        } finally {
            setIsImporting(false);
        }
    };

    const filteredItems = useMemo(() => {
        if (!searchTerm) return previewItems;
        return previewItems.filter(item =>
            item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.category?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [previewItems, searchTerm]);

    const handleEditItem = (item: ParsedItem) => {
        setEditingItem(item);
    };

    const handleUpdateItem = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingItem) return;
        setPreviewItems(prev => prev.map(it => it.originalIndex === editingItem.originalIndex ? editingItem : it));
        setEditingItem(null);
        toast.success('Cambios aplicados temporalmente');
    };

    const handleDeleteParsedItem = (index: number) => {
        setPreviewItems(prev => prev.filter(it => it.originalIndex !== index));
    };

    if (previewItems.length > 0) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
                <div className="bg-[#1a180a] border border-white/10 w-full max-w-5xl rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[90vh]">
                    <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black/20">
                        <div>
                            <h2 className="text-xl font-black text-white tracking-tight uppercase flex items-center gap-2">
                                <Check className="text-primary" /> Revisar Contenido ({previewItems.length})
                            </h2>
                            <p className="text-white/40 text-xs">Previsualiza y edita antes de agregar a la biblioteca global.</p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setPreviewItems([])}
                                className="px-4 py-2 rounded-lg bg-white/5 text-white/60 hover:text-white hover:bg-white/10 text-xs font-bold uppercase transition-all"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleSaveAllReview}
                                disabled={isImporting}
                                className="px-6 py-2 rounded-lg bg-primary text-background text-xs font-black uppercase tracking-wider hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center gap-2"
                            >
                                {isImporting ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />}
                                Guardar Todo
                            </button>
                        </div>
                    </div>

                    <div className="p-4 border-b border-white/5 bg-white/[0.02] flex items-center gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" size={16} />
                            <input
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Buscar en la lista importada..."
                                className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:border-primary/50 outline-none transition-all"
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-auto custom-scrollbar p-0">
                        <table className="w-full text-left border-collapse">
                            <thead className="sticky top-0 bg-[#1a180a] z-10 border-b border-white/5">
                                <tr>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-white/30 w-16">Logo</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-white/30">Nombre</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-white/30">Categoría</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-white/30">URL</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-white/30 text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredItems.map((item) => (
                                    <tr key={item.originalIndex} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-6 py-4">
                                            {item.logo ? (
                                                <img src={item.logo} alt="" className="w-10 h-10 object-contain rounded bg-black/40 p-1 border border-white/5" />
                                            ) : (
                                                <div className="w-10 h-10 bg-white/5 rounded flex items-center justify-center text-[10px] text-white/20">N/A</div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-white font-bold text-sm truncate max-w-[200px]">{item.name}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="px-2 py-0.5 rounded bg-white/5 text-white/40 text-[10px] font-bold uppercase tracking-wider">
                                                {item.category || 'Sin Categoría'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-white/30 text-[10px] truncate max-w-[250px] font-mono">{item.urls[0]}</p>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex gap-2 justify-end">
                                                <button
                                                    onClick={() => setSelectedForPreview(item)}
                                                    className="p-2 rounded-lg bg-white/5 text-primary hover:bg-primary hover:text-background transition-all"
                                                    title="Previsualizar"
                                                >
                                                    <Play size={14} fill="currentColor" />
                                                </button>
                                                <button
                                                    onClick={() => handleEditItem(item)}
                                                    className="p-2 rounded-lg bg-white/5 text-white/60 hover:bg-white/10 hover:text-white transition-all"
                                                    title="Editar"
                                                >
                                                    <Edit2 size={14} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteParsedItem(item.originalIndex!)}
                                                    className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all"
                                                    title="Eliminar de la lista"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Sub-modals for Preview and Edit */}
                {selectedForPreview && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-8 bg-black/95">
                        <div className="w-full max-w-4xl aspect-video bg-black rounded-2xl overflow-hidden relative border border-white/10">
                            <VideoPlayer urls={selectedForPreview.urls} title={selectedForPreview.name} />
                            <button
                                onClick={() => setSelectedForPreview(null)}
                                className="absolute top-4 right-4 z-[70] p-3 rounded-full bg-black/40 hover:bg-black/80 text-white backdrop-blur-md transition-all"
                            >
                                <X size={24} />
                            </button>
                        </div>
                    </div>
                )}

                {editingItem && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80">
                        <div className="bg-[#222] border border-white/10 w-full max-w-md rounded-2xl p-6 shadow-2xl">
                            <h3 className="text-white font-black uppercase mb-6 flex items-center gap-2">
                                <Edit2 size={18} className="text-primary" /> Editar Item
                            </h3>
                            <form onSubmit={handleUpdateItem} className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-white/40 uppercase">Nombre</label>
                                    <input
                                        value={editingItem.name}
                                        onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-primary"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-white/40 uppercase">Categoría</label>
                                    <input
                                        value={editingItem.category || ''}
                                        onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-primary"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-white/40 uppercase">URL de Logo</label>
                                    <input
                                        value={editingItem.logo || ''}
                                        onChange={(e) => setEditingItem({ ...editingItem, logo: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-primary"
                                    />
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setEditingItem(null)}
                                        className="flex-1 py-2.5 rounded-xl bg-white/5 text-white/60 font-bold text-xs uppercase hover:bg-white/10"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 py-2.5 rounded-xl bg-primary text-background font-black text-xs uppercase hover:scale-[1.02] transition-transform"
                                    >
                                        Aplicar
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-[#1a180a] border border-white/10 w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl relative">
                <div className="p-6 border-b border-white/5 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-black text-white tracking-tight uppercase">Agregar {type === 'channel' ? 'Canal' : type === 'movie' ? 'Película' : 'Serie'}</h2>
                        <p className="text-white/40 text-xs">Elige un método para agregar contenido global.</p>
                    </div>
                    <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="flex border-b border-white/5 bg-white/[0.02]">
                    <button
                        onClick={() => setMethod('manual')}
                        className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${method === 'manual' ? 'text-primary bg-primary/5' : 'text-white/40 hover:text-white'}`}
                    >
                        <Plus size={14} /> Manual
                    </button>
                    <button
                        onClick={() => setMethod('m3u_url')}
                        className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${method === 'm3u_url' ? 'text-primary bg-primary/5' : 'text-white/40 hover:text-white'}`}
                    >
                        <Link size={14} /> M3U URL
                    </button>
                    <button
                        onClick={() => setMethod('m3u_file')}
                        className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${method === 'm3u_file' ? 'text-primary bg-primary/5' : 'text-white/40 hover:text-white'}`}
                    >
                        <FileText size={14} /> M3U Archivo
                    </button>
                </div>

                <div className="p-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                    {method === 'manual' && (
                        <form onSubmit={handleSubmit(onSubmitManual)} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">Nombre</label>
                                    <input {...register('name')} placeholder="Ej: HBO Premium" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none" />
                                    {errors.name && <p className="text-red-400 text-[10px]">{errors.name.message}</p>}
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">Categoría</label>
                                    <input {...register('category')} placeholder="Ej: Premium" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none" />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">URLs de Streaming (una por línea)</label>
                                <textarea {...register('urls')} rows={3} placeholder="https://..." className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none resize-none" />
                                {errors.urls && <p className="text-red-400 text-[10px]">{errors.urls.message}</p>}
                            </div>

                            {(type === 'movie' || type === 'series') && (
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">Año</label>
                                        <input {...register('year')} type="number" placeholder="2024" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">Género</label>
                                        <input {...register('genre')} placeholder="Acción" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">Duración</label>
                                        <input {...register('duration')} placeholder="2h 15m" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none" />
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">Logo URL (Canales)</label>
                                    <input {...register('logo')} placeholder="https://..." className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">Poster URL (Películas/Series)</label>
                                    <input {...register('poster')} placeholder="https://..." className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none" />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-primary text-background font-black uppercase tracking-wider py-3 rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-xs"
                            >
                                {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : 'Guardar Contenido'}
                            </button>
                        </form>
                    )}

                    {method === 'm3u_url' && (
                        <div className="space-y-6 py-4">
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">URL de Lista M3U</label>
                                <input
                                    value={m3uUrl}
                                    onChange={(e) => setM3uUrl(e.target.value)}
                                    placeholder="https://ejemplo.com/lista.m3u"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none"
                                />
                            </div>
                            <button
                                onClick={handleM3UUrlImport}
                                disabled={isImporting || !m3uUrl}
                                className="w-full bg-primary text-background font-black uppercase tracking-wider py-3 rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-xs"
                            >
                                {isImporting ? <Loader2 className="animate-spin" size={16} /> : <><Upload size={16} /> Importar desde URL</>}
                            </button>
                        </div>
                    )}

                    {method === 'm3u_file' && (
                        <div className="space-y-6 py-4">
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="border-2 border-dashed border-white/10 rounded-2xl p-12 flex flex-col items-center justify-center gap-4 hover:border-primary/30 hover:bg-white/[0.02] transition-all cursor-pointer group"
                            >
                                <div className="p-4 rounded-full bg-white/5 text-white/20 group-hover:text-primary group-hover:bg-primary/10 transition-all">
                                    <Upload size={32} />
                                </div>
                                <div className="text-center">
                                    <p className="text-sm font-bold text-white tracking-tight">Haz clic para subir archivo M3U</p>
                                    <p className="text-white/40 text-[10px] mt-1 uppercase tracking-widest font-bold font-display">Soporta .m3u y .m3u8</p>
                                </div>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileImport}
                                    accept=".m3u,.m3u8"
                                    className="hidden"
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
