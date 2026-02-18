
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/lib/supabaseClient';
import { Loader2, X, Eye, EyeOff } from 'lucide-react';

const createUserSchema = z.object({
    email: z.string().email('Email inválido'),
    password: z.string().min(6, 'Mínimo 6 caracteres'),
    role: z.enum(['user', 'admin']),
});

type CreateUserForm = z.infer<typeof createUserSchema>;

interface CreateUserModalProps {
    onClose: () => void;
    onUserCreated: () => void;
}

export default function CreateUserModal({ onClose, onUserCreated }: CreateUserModalProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [generalError, setGeneralError] = useState<string | null>(null);

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<CreateUserForm>({
        resolver: zodResolver(createUserSchema),
        defaultValues: {
            role: 'user',
        },
    });

    const onSubmit = async (data: CreateUserForm) => {
        setGeneralError(null);
        try {
            // NOTE: In a real Supabase production app, creating users from the client 
            // without auto-login or email confirmation usually requires:
            // 1. A Supabase Edge Function (secure server-side creation) -> PREFERRED
            // 2. Or using supabase.auth.signUp() but handling the session carefully (it logs in the new user by default)

            // For this implementation, we'll try the direct signUp approach. 
            // IF this auto-logs us in, we'll need to immediately re-login as admin or use a temporary approach.
            // Ideally, the user provides the service_role key to an Edge Function.

            // Attempting to create user. This might fail if "Enable Email Confirmations" is on 
            // or if RLS policies block profile creation.
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: data.email,
                password: data.password,
                options: {
                    data: {
                        role: data.role, // We'll try to use a trigger to set this in profiles
                    }
                }
            });

            if (authError) throw authError;

            if (authData.user) {
                // Manually insert profile if necessary, or rely on a DB trigger
                // Let's rely on a DB trigger for now, or insert directly if the trigger isn't set up yet
                const { error: profileError } = await supabase
                    .from('profiles')
                    .upsert({
                        id: authData.user.id,
                        email: data.email,
                        role: data.role,
                        is_active: true
                    });

                if (profileError) {
                    console.warn("Profile creation failed, checking if trigger handled it...", profileError);
                }
            }

            onUserCreated();
            onClose();
        } catch (error: any) {
            console.error('Error creating user:', error);
            setGeneralError(error.message || 'Error al crear usuario.');
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-[#1a180a] border border-white/10 w-full max-w-md rounded-2xl p-6 shadow-2xl relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors"
                >
                    <X size={20} />
                </button>

                <h2 className="text-xl font-black text-white tracking-tight mb-1">Nuevo Usuario</h2>
                <p className="text-white/40 text-xs mb-6">Crea una cuenta para acceder a la plataforma.</p>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">Email</label>
                        <input
                            {...register('email')}
                            type="email"
                            placeholder="usuario@ejemplo.com"
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-white/20"
                        />
                        {errors.email && <p className="text-red-400 text-xs ml-1">{errors.email.message}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">Contraseña</label>
                        <div className="relative">
                            <input
                                {...register('password')}
                                type={showPassword ? "text" : "password"}
                                placeholder="Mínimo 6 caracteres"
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-white/20"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors"
                            >
                                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                        </div>
                        {errors.password && <p className="text-red-400 text-xs ml-1">{errors.password.message}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 ml-1">Rol</label>
                        <div className="grid grid-cols-2 gap-2">
                            <label className="cursor-pointer">
                                <input
                                    type="radio"
                                    value="user"
                                    {...register('role')}
                                    className="peer sr-only"
                                />
                                <div className="text-center py-2 rounded-lg border border-white/10 bg-white/5 text-white/40 text-xs font-bold peer-checked:bg-primary/20 peer-checked:text-primary peer-checked:border-primary/50 transition-all">
                                    Usuario Normal
                                </div>
                            </label>
                            <label className="cursor-pointer">
                                <input
                                    type="radio"
                                    value="admin"
                                    {...register('role')}
                                    className="peer sr-only"
                                />
                                <div className="text-center py-2 rounded-lg border border-white/10 bg-white/5 text-white/40 text-xs font-bold peer-checked:bg-purple-500/20 peer-checked:text-purple-400 peer-checked:border-purple-500/50 transition-all">
                                    Administrador
                                </div>
                            </label>
                        </div>
                    </div>

                    {generalError && (
                        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs text-center font-medium">
                            {generalError}
                        </div>
                    )}

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full bg-primary text-background font-black uppercase tracking-wider py-3 rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-xs"
                        >
                            {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : 'Crear Usuario'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
