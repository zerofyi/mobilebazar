import { Package } from 'lucide-react';
import { useState, type ImgHTMLAttributes, type ReactNode } from 'react';

type AppImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
    src?: string | null;
    /** Shown when there is no src or the image fails. Pass null for nothing. */
    fallback?: ReactNode;
};

/** <img> that never shows a broken-image icon. */
export function AppImage({ src, alt = '', fallback, className, ...props }: AppImageProps) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);

    if (!src || failedSrc === src) {
        return fallback === undefined ? (
            <Package className="text-muted-foreground/50 size-10" strokeWidth={1.25} />
        ) : (
            <>{fallback}</>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            className={className}
            onError={() => setFailedSrc(src)}
            {...props}
        />
    );
}