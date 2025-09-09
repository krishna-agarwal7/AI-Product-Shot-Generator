
import React, { useRef, useState } from 'react';
import type { ImageData } from '../types';

interface ImageUploaderProps {
  onImageUpload: (image: ImageData) => void;
  initialImage: string | null;
  isLoading: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, initialImage, isLoading }) => {
  const [imagePreview, setImagePreview] = useState<string | null>(initialImage);
  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setImagePreview(initialImage);
  }, [initialImage]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImagePreview(base64String);
        const [header, base64] = base64String.split(',');
        if (header && base64) {
          const mimeType = header.match(/:(.*?);/)?.[1] || file.type;
          onImageUpload({ base64, mimeType });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 h-full flex flex-col">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">1. Your Photo</h2>
      <div className="flex-grow aspect-square bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden border-2 border-dashed border-gray-300">
        {isLoading ? (
          <div className="text-gray-500">Loading example...</div>
        ) : imagePreview ? (
          <img src={imagePreview} alt="Original upload" className="object-contain h-full w-full" />
        ) : (
          <div className="text-center text-gray-500 p-4">
            <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
              <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 4v.01M28 8l10.59 10.59a2 2 0 010 2.82L33 27M28 8l-6 6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p>Upload an image to get started</p>
          </div>
        )}
      </div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />
      <button
        onClick={handleButtonClick}
        className="mt-6 w-full bg-gray-200 text-gray-700 font-semibold py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors duration-200"
      >
        Upload Different Image
      </button>
    </div>
  );
};
