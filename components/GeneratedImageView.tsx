
import React from 'react';
import type { ImageData } from '../types';
import { Spinner } from './Spinner';
import { ErrorMessage } from './ErrorMessage';

interface GeneratedImageViewProps {
  imageData: ImageData | null;
  isLoading: boolean;
  error: string | null;
}

export const GeneratedImageView: React.FC<GeneratedImageViewProps> = ({ imageData, isLoading, error }) => {
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="text-center">
          <Spinner />
          <p className="text-gray-600 mt-4 font-semibold">Generating your product shot...</p>
          <p className="text-gray-500 text-sm mt-2">This may take a moment. The AI is working its magic!</p>
        </div>
      );
    }

    if (error) {
      return <ErrorMessage message={error} />;
    }

    if (imageData) {
      const imageUrl = `data:${imageData.mimeType};base64,${imageData.base64}`;
      return <img src={imageUrl} alt="Generated product shot" className="object-contain h-full w-full" />;
    }

    return (
      <div className="text-center text-gray-500 p-4">
        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>
        <p className="mt-2 font-semibold">Your generated image will appear here.</p>
        <p className="text-sm">Click "Generate Product Shot" to begin.</p>
      </div>
    );
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 h-full flex flex-col">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">2. AI-Generated Shot</h2>
      <div className="flex-grow aspect-square bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden border-2 border-dashed border-gray-300">
        {renderContent()}
      </div>
       {imageData && (
        <a 
          href={`data:${imageData.mimeType};base64,${imageData.base64}`} 
          download="product-shot.jpg"
          className="mt-6 w-full bg-green-500 text-white text-center font-semibold py-3 px-4 rounded-lg hover:bg-green-600 transition-colors duration-200"
        >
          Download Image
        </a>
      )}
    </div>
  );
};
