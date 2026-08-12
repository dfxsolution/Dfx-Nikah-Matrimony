'use client';

import React, { useState } from 'react';
import Image, { ImageProps } from 'next/image';
import { User, ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SafeImageProps extends Omit<ImageProps, 'src'> {
  src: string | null | undefined;
  fallbackType?: 'avatar' | 'cover';
}

export function SafeImage({ src, fallbackType = 'cover', className, alt, ...props }: SafeImageProps) {
  const [error, setError] = useState(false);

  if (!src || error) {
    return (
      <div className={cn("flex items-center justify-center bg-muted", className)}>
        {fallbackType === 'avatar' ? (
          <User className="h-1/2 w-1/2 text-muted-foreground opacity-50" />
        ) : (
          <ImageIcon className="h-1/4 w-1/4 text-muted-foreground opacity-50" />
        )}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt || "Image"}
      className={className}
      onError={() => setError(true)}
      {...props}
    />
  );
}
