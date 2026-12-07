import React, { useState, useEffect } from 'react';
import { resolveAssetUrl } from '../utils/assetResolver';

interface TestimonialAvatarProps {
  src?: string | null;
  name: string;
  sizeClass?: string;
}

export const TestimonialAvatar: React.FC<TestimonialAvatarProps> = ({
  src,
  name,
  sizeClass = 'w-11 h-11'
}) => {
  const resolvedSrc = resolveAssetUrl(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [resolvedSrc]);

  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'BM';

  if (!resolvedSrc || hasError) {
    return (
      <div
        aria-label={name}
        className={`${sizeClass} rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center border border-blue-200 shrink-0 select-none`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={name}
      referrerPolicy="no-referrer"
      decoding="async"
      onError={() => setHasError(true)}
      className={`${sizeClass} rounded-full object-cover border border-slate-300 bg-white shrink-0`}
    />
  );
};
