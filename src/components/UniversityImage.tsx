import { useState } from "react";

interface UniversityImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  isHero?: boolean;
}

export function UniversityImage({
  src,
  alt,
  className = "",
  fallbackTitle,
  isHero = false,
}: UniversityImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} flex flex-col items-center justify-center bg-gradient-to-br from-midnight-navy via-deep-emerald-green to-midnight-navy text-ivory-white p-6 text-center`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="w-10 h-10 text-royal-gold/80 mb-2"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <polygon points="12 2 14.9 8.6 22 9.3 16.6 14 18.2 21 12 17.3 5.8 21 7.4 14 2 9.3 9.1 8.6 12 2" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        {!isHero && (
          <span className="font-headline text-title-md text-ivory-white/90">
            {fallbackTitle || alt}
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
