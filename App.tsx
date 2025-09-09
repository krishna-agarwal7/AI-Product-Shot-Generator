
import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { GeneratedImageView } from './components/GeneratedImageView';
import { editImage } from './services/geminiService';
import type { ImageData } from './types';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<ImageData | null>(null);
  const [generatedImage, setGeneratedImage] = useState<ImageData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const initialImageUrl = 'https://i.imgur.com/eBwZ8Q5.jpeg';

  const convertUrlToImageData = useCallback(async (url: string): Promise<ImageData> => {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Failed to fetch image. Status: ${response.status}`);
    }
    const blob = await response.blob();
    const reader = new FileReader();
    return new Promise((resolve, reject) => {
        reader.onloadend = () => {
            const base64String = reader.result as string;
            const [header, base64] = base64String.split(',');
            if (!header || !base64) {
              reject(new Error("Invalid base64 string"));
              return;
            }
            const mimeType = header.match(/:(.*?);/)?.[1] || 'image/jpeg';
            resolve({ base64, mimeType });
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
  }, []);

  useEffect(() => {
    const loadInitialImage = async () => {
      try {
        setIsLoading(true);
        const imageData = await convertUrlToImageData(initialImageUrl);
        setOriginalImage(imageData);
      } catch (err) {
        setError('Failed to load the initial example image.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    loadInitialImage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [convertUrlToImageData]);

  const handleImageUpload = (image: ImageData) => {
    setOriginalImage(image);
    setGeneratedImage(null);
    setError(null);
  };

  const handleGenerateImage = async () => {
    if (!originalImage) {
      setError('Please upload an image first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    const prompt = "Create a professional product image for the given trousers for a men's clothing store website. The trousers should be worn by a male model with a natural pose. Keep the details of the trousers (color, fabric, logo, drawstring) exactly the same. The background should be a clean, solid white.";

    try {
      const result = await editImage(originalImage, prompt);
      setGeneratedImage(result);
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred while generating the image.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-3">AI Product Shot Generator</h1>
          <p className="max-w-2xl mx-auto text-lg text-gray-600">
            Transform your simple clothing photos into high-quality, model-worn product shots ready for your e-commerce store in a single click.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <ImageUploader onImageUpload={handleImageUpload} initialImage={`data:image/jpeg;base64,${originalImage?.base64}`} isLoading={!originalImage && isLoading}/>
          <GeneratedImageView imageData={generatedImage} isLoading={isLoading} error={error} />
        </div>

        <div className="mt-12 text-center">
          <button
            onClick={handleGenerateImage}
            disabled={!originalImage || isLoading}
            className="bg-blue-600 text-white font-bold text-lg py-4 px-10 rounded-lg shadow-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:transform-none"
          >
            {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </>
            ) : '✨ Generate Product Shot'}
          </button>
        </div>
      </main>
    </div>
  );
};

export default App;
