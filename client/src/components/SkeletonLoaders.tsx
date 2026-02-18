/**
 * Premium skeleton loaders for the streaming app.
 * These show shimmer placeholders while real content loads.
 */

export function SkeletonHero() {
    return (
        <div className="relative h-[60vh] md:h-[70vh] lg:h-[80vh] w-full overflow-hidden bg-background">
            {/* Background shimmer */}
            <div className="absolute inset-0 skeleton-shimmer" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />

            {/* Content placeholders */}
            <div className="absolute bottom-16 md:bottom-20 left-6 md:left-10 lg:left-16 space-y-4 z-10">
                {/* Badge */}
                <div className="h-5 w-28 rounded-md skeleton-shimmer" />
                {/* Title */}
                <div className="h-12 md:h-16 w-64 md:w-96 rounded-lg skeleton-shimmer" />
                <div className="h-12 md:h-16 w-48 md:w-72 rounded-lg skeleton-shimmer" />
                {/* Description */}
                <div className="space-y-2 mt-2">
                    <div className="h-4 w-80 md:w-[500px] rounded skeleton-shimmer" />
                    <div className="h-4 w-64 md:w-96 rounded skeleton-shimmer" />
                </div>
                {/* Buttons */}
                <div className="flex gap-3 mt-4">
                    <div className="h-12 w-36 rounded-xl skeleton-shimmer" />
                    <div className="h-12 w-32 rounded-xl skeleton-shimmer" />
                </div>
            </div>

            {/* Dots indicator */}
            <div className="absolute bottom-6 right-10 lg:right-16 flex items-center gap-2">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className={`h-1 rounded-full skeleton-shimmer ${i === 0 ? 'w-12' : 'w-3'}`} />
                ))}
            </div>
        </div>
    );
}

export function SkeletonChannelRow() {
    return (
        <div className="space-y-3">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-1 h-3.5 rounded-full skeleton-shimmer" />
                    <div className="h-4 w-24 rounded skeleton-shimmer" />
                </div>
                <div className="h-6 w-32 rounded-lg skeleton-shimmer" />
            </div>

            {/* Category chips */}
            <div className="flex gap-1.5">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className={`h-6 rounded-md skeleton-shimmer ${i === 0 ? 'w-16' : 'w-20'}`} />
                ))}
            </div>

            {/* Channel cards */}
            <div className="flex gap-3 overflow-hidden">
                {[...Array(8)].map((_, i) => (
                    <div key={i} className="min-w-[150px] md:min-w-[180px]" style={{ opacity: 1 - (i * 0.1) }}>
                        <div className="aspect-video rounded-lg skeleton-shimmer mb-1.5" />
                        <div className="space-y-1 px-0.5">
                            <div className="h-3 w-full rounded skeleton-shimmer" />
                            <div className="h-2 w-16 rounded skeleton-shimmer" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function SkeletonContentRow() {
    return (
        <div className="space-y-3">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-1 h-3.5 rounded-full skeleton-shimmer" />
                    <div className="h-4 w-32 rounded skeleton-shimmer" />
                </div>
            </div>

            {/* Genre chips */}
            <div className="flex gap-1.5">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className={`h-6 rounded-md skeleton-shimmer ${i === 0 ? 'w-14' : 'w-20'}`} />
                ))}
            </div>

            {/* Movie cards */}
            <div className="flex gap-3 overflow-hidden">
                {[...Array(10)].map((_, i) => (
                    <div key={i} className="min-w-[110px] md:min-w-[140px]" style={{ opacity: 1 - (i * 0.08) }}>
                        <div className="aspect-[2/3] rounded-lg skeleton-shimmer mb-1" />
                        <div className="space-y-1 px-0.5">
                            <div className="h-2.5 w-full rounded skeleton-shimmer" />
                            <div className="h-2 w-12 rounded skeleton-shimmer" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function SkeletonRadioGrid() {
    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center gap-2">
                <div className="w-1 h-3.5 rounded-full skeleton-shimmer" />
                <div className="h-4 w-36 rounded skeleton-shimmer" />
            </div>

            {/* Radio cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="flex flex-col items-center p-4" style={{ opacity: 1 - (i * 0.12) }}>
                        <div className="w-16 h-16 rounded-full skeleton-shimmer mb-3" />
                        <div className="h-3 w-20 rounded skeleton-shimmer mb-1" />
                        <div className="h-2 w-12 rounded skeleton-shimmer" />
                    </div>
                ))}
            </div>
        </div>
    );
}
