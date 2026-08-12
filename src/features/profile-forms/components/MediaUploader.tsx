'use client';

import { SafeImage as Image } from '@/components/ui/safe-image';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import imageCompression from 'browser-image-compression';
import { UploadCloud, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MediaUploaderProps {
  onUpload: (file: File) => Promise<void>;
  maxFiles?: number;
  accept?: Record<string, string[]>;
  maxSizeMB?: number;
}

export function MediaUploader({ 
  onUpload, 
  maxFiles = 1, 
  accept = {
    'image/*': ['.jpeg', '.jpg', '.png', '.webp']
  },
  maxSizeMB = 5 
}: MediaUploaderProps) {
  const [isCompressing, setIsCompressing] = useState(false);
  const [previews, setPreviews] = useState<{url: string, file: File}[]>([]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setIsCompressing(true);
    
    try {
      const processedFiles = await Promise.all(
        acceptedFiles.map(async (file) => {
          if (file.type.startsWith('image/')) {
            const options = {
              maxSizeMB: maxSizeMB,
              maxWidthOrHeight: 1920,
              useWebWorker: true,
            };
            const compressedFile = await imageCompression(file, options);
            return compressedFile;
          }
          return file; // If not an image (e.g. video), return as is
        })
      );

      // Create previews
      const newPreviews = processedFiles.map(file => ({
        url: URL.createObjectURL(file),
        file
      }));
      
      setPreviews(prev => [...prev, ...newPreviews].slice(0, maxFiles));
      
      // In a real app, you might upload all at once or trigger the callback per file
      if (processedFiles.length > 0) {
        await onUpload(processedFiles[0]); // Just uploading first for this example
      }
    } catch (error) {
      console.error('Error compressing/uploading image:', error);
    } finally {
      setIsCompressing(false);
    }
  }, [maxSizeMB, maxFiles, onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept,
    maxFiles,
  });

  const removePreview = (index: number) => {
    setPreviews(prev => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].url);
      updated.splice(index, 1);
      return updated;
    });
  };

  return (
    <div className="w-full space-y-4">
      <div 
        {...getRootProps()} 
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
          ${isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:bg-accent/50'}`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="p-3 bg-primary/10 rounded-full">
            <UploadCloud className="h-6 w-6 text-primary" />
          </div>
          <div className="space-y-1 text-sm">
            <p className="font-medium">
              {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
            </p>
            <p className="text-muted-foreground">or click to browse</p>
          </div>
          <p className="text-xs text-muted-foreground pt-2">
            Max {maxSizeMB}MB per file. Supports JPEG, PNG, WEBP.
          </p>
        </div>
      </div>

      {isCompressing && (
        <div className="flex items-center justify-center py-4 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin mr-2" />
          Optimizing media...
        </div>
      )}

      {previews.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
          {previews.map((preview, idx) => (
            <div key={idx} className="relative group rounded-md overflow-hidden border border-border aspect-square bg-muted">
              {preview.file.type.startsWith('image/') ? (
                <Image src={preview.url} alt="preview" fill unoptimized className="object-cover rounded-lg" />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <ImageIcon className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button 
                  variant="destructive" 
                  size="icon" 
                  className="h-8 w-8 rounded-full"
                  onClick={(e) => {
                    e.stopPropagation();
                    removePreview(idx);
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
