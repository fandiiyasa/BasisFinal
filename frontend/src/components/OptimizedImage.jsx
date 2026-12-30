import React, { memo } from 'react';
import { lqipFor } from '../lib/imageLqip';

/**
 * OptimizedImage — Responsive image component with WebP support
 * Features:
 * - Automatic WebP with JPEG fallback
 * - Inline LQIP (tiny blurred placeholder) behind the photo while it loads
 * - Native lazy loading + high fetch priority for the LCP image
 * - Proper width/height for CLS prevention
 */
function OptimizedImage({
  src, // path without extension, e.g., '/images/barber-hero'
  alt = '',
  className = '',
  width = 1200,
  height = 800,
  loading = 'lazy',
  priority = false, // set true for LCP images
  style,
}) {
  const basePath = src.replace(/\.(jpg|jpeg|webp)$/i, '');
  const lqip = lqipFor(basePath);

  const placeholderStyle = lqip
    ? {
        backgroundImage: `url("${lqip}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }
    : undefined;

  return (
    <picture>
      <source type="image/webp" srcSet={`${basePath}.webp`} />
      <img
        src={`${basePath}.jpg`}
        alt={alt}
        className={className}
        width={width}
        height={height}
        loading={priority ? 'eager' : loading}
        decoding={priority ? 'sync' : 'async'}
        {...(priority && { fetchpriority: 'high' })}
        style={{ ...placeholderStyle, ...style }}
        {...(alt === '' && { 'aria-hidden': 'true' })}
      />
    </picture>
  );
}

export default memo(OptimizedImage);
