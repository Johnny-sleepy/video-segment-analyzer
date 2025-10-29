
import React from 'react';
import { UploadIcon } from './icons';

interface FileUploadProps {
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileChange }) => {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-center">
      <div className="max-w-lg">
        <UploadIcon />
        <h2 className="mt-6 text-3xl font-extrabold text-white tracking-tight">Upload Your Video</h2>
        <p className="mt-2 text-base text-content-200">
          Select a video file to begin analyzing. We'll generate an activity graph to help you find and cut the perfect segments.
        </p>
        <div className="mt-8">
          <label
            htmlFor="file-upload"
            className="cursor-pointer inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-brand-primary hover:bg-brand-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 focus:ring-brand-secondary transition-transform transform hover:scale-105"
          >
            <span>Select Video File</span>
            <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="video/*" onChange={onFileChange} />
          </label>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
