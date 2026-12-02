import { useState } from 'react';

export interface ProjectImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
}

export function ProjectImage({ src, alt, width, height, className = "" }: ProjectImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt || 'Project image unavailable'}
        className={`bg-gradient-to-br from-slate-200 via-slate-100 to-slate-300 dark:from-zinc-800 dark:via-zinc-900 dark:to-zinc-800 ${className}`}
      />
    );
  }

  return (
    <picture>
      <img 
        src={src} 
        alt={alt}
        width={width}
        height={height}
        className={className}
        onError={() => setHasError(true)}
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
}

export default ProjectImage;
