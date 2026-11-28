import { useState } from 'react';

export interface ProjectImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
}

export function ProjectImage({ src, fallbackSrc, alt, className = "" }: ProjectImageProps) {
  const [errorSrc, setErrorSrc] = useState<string | null>(null);

  const currentSrc = errorSrc === src && fallbackSrc ? fallbackSrc : src;

  return (
    <img 
      src={currentSrc} 
      alt={alt} 
      className={className}
      onError={() => {
        if (fallbackSrc && errorSrc !== src) {
          setErrorSrc(src);
        }
      }}
      loading="lazy"
      decoding="async"
    />
  );
}

export default ProjectImage;
