
import React, { useState, useCallback } from 'react';
import { ProcessedFile, TableRow } from '../types';
import { Spinner } from './Spinner';
import { CopyIcon } from './icons/CopyIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { CheckIcon } from './icons/CheckIcon';

interface ResultCardProps {
  processedFile: ProcessedFile;
}

const TABLE_HEADERS: (keyof TableRow)[] = [
  'Periodo',
  'Demanda',
  'Consumo Total',
  'Factor de potencia',
  'Factor de carga',
  'Precio Medio',
];

export const ResultCard: React.FC<ResultCardProps> = ({ processedFile }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    if (!processedFile.data) return;
    const header = TABLE_HEADERS.join('\t');
    const rows = processedFile.data.map(row =>
      TABLE_HEADERS.map(header => row[header]).join('\t')
    );
    const textToCopy = [header, ...rows].join('\n');
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [processedFile.data]);

  const handleExport = useCallback(() => {
    if (!processedFile.data) return;
    const header = TABLE_HEADERS.join(',');
    const rows = processedFile.data.map(row =>
      TABLE_HEADERS.map(header => `"${row[header]}"`).join(',')
    );
    const csvContent = [header, ...rows].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    const originalFilename = processedFile.file.name.substring(0, processedFile.file.name.lastIndexOf('.'));
    link.setAttribute('download', `${originalFilename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [processedFile.data, processedFile.file.name]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <p className="font-semibold text-gray-800 dark:text-gray-200 truncate" title={processedFile.file.name}>
          {processedFile.file.name}
        </p>
      </div>
      <div className="p-4 flex-grow flex flex-col justify-center items-center">
        {processedFile.status === 'processing' && <Spinner />}
        {processedFile.status === 'error' && (
          <div className="text-center text-red-500">
            <p className="font-bold">Error</p>
            <p className="text-sm">{processedFile.error}</p>
          </div>
        )}
        {processedFile.status === 'success' && processedFile.data && (
          <div className="w-full">
            <div className="flex justify-end gap-2 mb-2">
                <button onClick={handleCopy} className="p-2 rounded-md bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                  {copied ? <CheckIcon className="w-5 h-5 text-green-500" /> : <CopyIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />}
                </button>
                <button onClick={handleExport} className="p-2 rounded-md bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                  <DownloadIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                  <tr>
                    {TABLE_HEADERS.map(header => (
                      <th key={header} scope="col" className="px-4 py-2">{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {processedFile.data.map((row, index) => (
                    <tr key={index} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
                      {TABLE_HEADERS.map(header => (
                        <td key={header} className="px-4 py-2 font-medium text-gray-900 dark:text-white whitespace-nowrap">{row[header]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
