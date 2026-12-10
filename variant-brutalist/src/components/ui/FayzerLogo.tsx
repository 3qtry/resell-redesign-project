import React from 'react';

type LogoVariant = 'header' | 'mobile' | 'desktop' | 'core' | 'master';

interface FayzerLogoProps {
  variant?: LogoVariant;
  className?: string;
  decorative?: boolean;
}

const BASE = import.meta.env.BASE_URL;

const LOGO_ASSETS = {
  mobile: {
    src: `${BASE}assets/brand/fayzer-logo-mobile-28.svg`,
    size: 28,
  },
  desktop: {
    src: `${BASE}assets/brand/fayzer-logo-desktop-32.svg`,
    size: 32,
  },
  core: {
    src: `${BASE}assets/brand/fayzer-logo-64.svg`,
    size: 64,
  },
  master: {
    src: `${BASE}assets/brand/fayzer-logo-master-256.svg`,
    size: 256,
  },
} as const;

export const FayzerLogo: React.FC<FayzerLogoProps> = ({
  variant = 'desktop',
  className = '',
  decorative = false,
}) => {
  const alt = decorative ? '' : 'Fayzer Resell';
  const ariaHidden = decorative ? true : undefined;

  if (variant === 'header') {
    return (
      <>
        <img
          src={LOGO_ASSETS.mobile.src}
          width={LOGO_ASSETS.mobile.size}
          height={LOGO_ASSETS.mobile.size}
          alt={alt}
          aria-hidden={ariaHidden}
          decoding="async"
          className={`block sm:hidden shrink-0 select-none ${className}`.trim()}
        />
        <img
          src={LOGO_ASSETS.desktop.src}
          width={LOGO_ASSETS.desktop.size}
          height={LOGO_ASSETS.desktop.size}
          alt={alt}
          aria-hidden={ariaHidden}
          decoding="async"
          className={`hidden sm:block shrink-0 select-none ${className}`.trim()}
        />
      </>
    );
  }

  const asset = LOGO_ASSETS[variant];

  return (
    <img
      src={asset.src}
      width={asset.size}
      height={asset.size}
      alt={alt}
      aria-hidden={ariaHidden}
      decoding="async"
      className={`block shrink-0 select-none ${className}`.trim()}
    />
  );
};
