import { useEffect, useState } from 'react';

/**
 * Resolve an optional image dropped into /public/gags. Returns the URL once the
 * file has actually loaded, or null while loading / when it does not exist, so
 * callers can render a drawn SVG fallback without ever flashing a broken image.
 */
export const gagImageUrl = (file: string) => `${import.meta.env.BASE_URL}gags/${file}`;

export function useOptionalImage(file: string): string | null {
  const [loaded, setLoaded] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const url = gagImageUrl(file);
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setLoaded(url);
    };
    img.onerror = () => {
      if (!cancelled) setLoaded(null);
    };
    img.src = url;
    return () => {
      cancelled = true;
    };
  }, [file]);

  return loaded;
}
