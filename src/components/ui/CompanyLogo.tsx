import React, { useState, useEffect } from 'react';
import { Building2 } from 'lucide-react';

interface CompanyLogoProps {
  src?: string | null;
  alt: string;
  companyName?: string;
  wrapperClassName: string;
  imgClassName?: string;
  fallbackMode?: 'icon' | 'initial';
  fallbackClassName?: string;
  iconSize?: number;
}

/**
 * Resilient logo component that falls back cleanly to a Building2 icon or company initial
 * when external URLs fail to load (404, hotlink block, CORS, timeout).
 */
export function CompanyLogo({
  src,
  alt,
  companyName,
  wrapperClassName,
  imgClassName = 'w-full h-full object-contain',
  fallbackMode = 'icon',
  fallbackClassName,
  iconSize = 20,
}: CompanyLogoProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const showImage = Boolean(src && src.trim() && !failed);
  if (!showImage) {
    return (
      <div
        className={
          fallbackClassName ||
          `${wrapperClassName} flex items-center justify-center text-[#a5a5a5]`
        }
        aria-hidden={fallbackMode === 'icon' ? true : undefined}
      >
        {fallbackMode === 'initial' ? (
          <span>{(companyName || alt || '?').trim().charAt(0).toUpperCase()}</span>
        ) : (
          <Building2 size={iconSize} />
        )}
      </div>
    );
  }

  return (
    <div className={wrapperClassName}>
      <img
        src={src!}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className={imgClassName}
      />
    </div>
  );
}
