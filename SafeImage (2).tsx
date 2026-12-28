import { useState } from 'react';
import { Film } from 'lucide-react';
import { isValidSafeUrl } from '../shared/domain';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed || !isValidSafeUrl(src)) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#161D27] via-[#11161E] to-[#0B0F15] text-[#9AA3B2] p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Film className="w-7 h-7 opacity-50 mb-2" />
        {fallbackTitle && (
          <span className="text-xs text-center line-clamp-2 max-w-[20ch] opacity-80">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
