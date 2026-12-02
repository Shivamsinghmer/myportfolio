export default function LoadingSkeleton({ className = '', style }) {
    return (
        <span
            aria-hidden="true"
            className={`relative block overflow-hidden rounded bg-border/65 before:absolute before:inset-0 before:-translate-x-full before:bg-linear-to-r before:from-transparent before:via-white/65 before:to-transparent before:content-[''] motion-safe:before:animate-[skeleton-sweep_1.8s_ease-in-out_infinite] dark:before:via-white/12 ${className}`}
            style={style}
        />
    );
}
