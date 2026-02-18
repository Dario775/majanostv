import { ReactNode } from 'react';
import { useInView } from '@/hooks/useInView';

interface AnimatedSectionProps {
    children: ReactNode;
    delay?: number;      // delay in ms (0, 100, 200, 300...)
    direction?: 'up' | 'left' | 'right' | 'fade';
    className?: string;
}

/**
 * Wrapper component that animates its children when they scroll into view.
 * Uses IntersectionObserver for performance-friendly scroll detection.
 */
export default function AnimatedSection({
    children,
    delay = 0,
    direction = 'up',
    className = '',
}: AnimatedSectionProps) {
    const { ref, isInView } = useInView({ threshold: 0.05 });

    const transforms: Record<string, string> = {
        up: 'translateY(40px)',
        left: 'translateX(-40px)',
        right: 'translateX(40px)',
        fade: 'translateY(0)',
    };

    return (
        <div
            ref={ref}
            className={className}
            style={{
                opacity: isInView ? 1 : 0,
                transform: isInView ? 'translate(0, 0)' : transforms[direction],
                filter: isInView ? 'blur(0px)' : 'blur(6px)',
                transition: `opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, 
                             transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms,
                             filter 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
                willChange: 'opacity, transform, filter',
            }}
        >
            {children}
        </div>
    );
}
