import React, { useEffect, useState } from 'react';
import { Film, Image as ImageIcon } from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  mediaType?: 'image' | 'video';
  poster?: string;
  className?: string;
  controls?: boolean;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  priority?: boolean;
  videoRef?: React.Ref<HTMLVideoElement>;
}

export function MediaFrame({
  src,
  alt,
  mediaType = 'image',
  poster,
  className = 'w-full h-full object-cover',
  controls = false,
  autoPlay = false,
  muted = true,
  loop = true,
  priority = false,
  videoRef,
}: MediaFrameProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt || 'Media placeholder'}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0D0D0F] via-[#0B0B0D] to-[#08080A] text-[#A1A1A1] p-6 text-center w-full h-full ${className}`}
      >
        {mediaType === 'video' ? (
          <Film className="w-7 h-7 text-[#9DFF3F]/85" />
        ) : (
          <ImageIcon className="w-7 h-7 text-[#9DFF3F]/85" />
        )}
        {alt && (
          <span className="text-xs font-medium text-white/80 max-w-[220px] truncate">
            {alt}
          </span>
        )}
      </div>
    );
  }

  if (mediaType === 'video') {
    return (
      <video
        ref={videoRef}
        src={src}
        poster={poster || undefined}
        controls={controls}
        autoPlay={autoPlay}
        muted={muted}
        loop={loop}
        playsInline
        preload="metadata"
        onError={() => setHasError(true)}
        className={`block w-full h-full ${className}`}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      onError={() => setHasError(true)}
      className={`block w-full h-full ${className}`}
    />
  );
}
