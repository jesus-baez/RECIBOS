
import React, { useState, useCallback } from 'react';
import { FileUpload } from './components/FileUpload';
import { ResultCard } from './components/ResultCard';
import { analyzeDocument } from './services/geminiService';
import { ProcessedFile, TableRow } from './types';

const App: React.FC = () => {
  const [processedFiles, setProcessedFiles] = useState<ProcessedFile[]>([]);

  const handleFiles = useCallback(async (files: FileList) => {
    const newFiles: ProcessedFile[] = Array.from(files).map(file => ({
      id: `${file.name}-${file.lastModified}`,
      file,
      status: 'processing',
      data: null,
      error: null,
    }));

    setProcessedFiles(prev => [...prev, ...newFiles]);

    for (const file of newFiles) {
      try {
        // FIX: Pass the 'file' property of the ProcessedFile object to the analyzeDocument function.
        const data = await analyzeDocument(file.file);
        if (data.length === 0) {
            throw new Error("No table found or data could not be extracted.");
        }
        setProcessedFiles(prev =>
          prev.map(pf =>
            pf.id === file.id ? { ...pf, status: 'success', data } : pf
          )
        );
      } catch (error) {
        console.error('Error processing file:', error);
        setProcessedFiles(prev =>
          prev.map(pf =>
            pf.id === file.id
              ? { ...pf, status: 'error', error: error instanceof Error ? error.message : 'An unknown error occurred' }
              : pf
          )
        );
      }
    }
  }, []);

  const handleReset = () => {
    setProcessedFiles([]);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-teal-400">
            CFE Bill Extractor
          </h1>
          <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
            Upload your CFE bills (JPG, PNG, PDF) to extract billing tables with AI.
          </p>
        </header>

        <main>
          {processedFiles.length === 0 ? (
            <FileUpload onFilesSelected={handleFiles} />
          ) : (
             <div className="text-center mb-8">
              <button
                onClick={handleReset}
                className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300"
              >
                Start Over
              </button>
            </div>
          )}

          {processedFiles.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {processedFiles.map(file => (
                <ResultCard key={file.id} processedFile={file} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
