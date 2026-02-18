
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/lib/supabaseClient';
import { Loader2, X, Save } from 'lucide-react';
import { toast } from 'sonner';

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

interface EditContentModalProps {
    item: any;
    onClose: () => void;
    onSuccess: () => void;
}

export default function EditContentModal({ item, onClose, onSuccess }: EditContentModalProps) {
    const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<ContentForm>({
        resolver: zodResolver(contentSchema),
        defaultValues: {
            name: item.name,
            urls: Array.isArray(item.urls) ? item.urls.join('\n') : item.urls,
            category: item.category || '',
            logo: item.logo || '',
            poster: item.poster || '',
            description: item.description || '',
            genre: item.genre || '',
            year: item.year?.toString() || '',
            duration: item.duration || '',
        }
    });

    const onSubmit = async (data: ContentForm) => {
        try {
            const { error } = await supabase
                .from('content')
                .update({
                    ...data,
                    urls: data.urls.split('\n').filter(u => u.trim() !== ''),
                    year: data.year ? parseInt(data.year) : null,
                })
                .eq('id', item.id);

            if (error) throw error;
            toast.success('Cambios guardados correctamente');
            onSuccess();
            onClose();
        } catch (error: any) {
            console.error('Error:', error);
            toast.error(error.message || 'Error al actualizar');
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-[#1a180a] border border-white/10 w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl relative">
                <div className="p-6 border-b border-white/5 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-black text-white tracking-tight uppercase">Editar Contenido</h2>
                        <p className="text-white/40 text-xs">Modifica los detalles de este elemento.</p>
                    </div>
                    <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">Nombre</label>
                            <input {...register('name')} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:border-primary outline-none" />
                            {errors.name && <p className="text-red-400 text-[10px]">{errors.name.message}</p>}
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">Categoría</label>
                            <input {...register('category')} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:border-primary outline-none" />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">URLs (una por línea)</label>
                        <textarea {...register('urls')} rows={4} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:border-primary outline-none resize-none font-mono" />
                        {errors.urls && <p className="text-red-400 text-[10px]">{errors.urls.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">Año</label>
                            <input {...register('year')} type="number" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:border-primary outline-none" />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">Duración</label>
                            <input {...register('duration')} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:border-primary outline-none" />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">Logo / Miniatura URL</label>
                        <input {...register('logo')} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:border-primary outline-none" />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">Poster URL (Películas)</label>
                        <input {...register('poster')} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:border-primary outline-none" />
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 rounded-xl bg-white/5 text-white/60 font-bold text-xs uppercase hover:bg-white/10 transition-all"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 bg-primary text-background font-black uppercase tracking-wider py-3 rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-xs"
                        >
                            {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : <><Save size={16} /> Guardar Cambios</>}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
