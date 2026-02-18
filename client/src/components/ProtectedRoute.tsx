import { Redirect } from 'wouter';
import { useAuth } from '@/context/AuthContext';
import { Loader2 } from 'lucide-react';
import React from 'react';

interface ProtectedRouteProps {
    adminOnly?: boolean;
    children: React.ReactNode;
}

export default function ProtectedRoute({ adminOnly = false, children }: ProtectedRouteProps) {
    const { user, isAdmin, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0a0a05] text-white">
                <Loader2 className="animate-spin text-primary" size={48} />
            </div>
        );
    }

    if (!user) {
        return <Redirect to="/login" />;
    }

    if (adminOnly && !isAdmin) {
        return <Redirect to="/" />;
    }

    return <>{children}</>;
}
