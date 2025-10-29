
import React, { useState, useRef, useCallback, useEffect } from 'react';
import type { AnalysisDataPoint, Segment } from './types';
import { analyzeVideo } from './services/videoAnalyzer';
import FileUpload from './components/FileUpload';
import ActivityGraph from './components/ActivityGraph';
import VideoPlayer from './components/VideoPlayer';
import { CutIcon, PlayIcon, LoadingIcon } from './components/icons';

export default function App() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [analysisData, setAnalysisData] = useState<AnalysisDataPoint[]>([]);
  const [selectedSegment, setSelectedSegment] = useState<Segment | null>(null);
  const [selectionStart, setSelectionStart] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [zoomDomain, setZoomDomain] = useState<{ x1: number, x2: number } | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    return () => {
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [videoUrl]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('video/')) {
      resetState();
      setVideoFile(file);
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
    } else {
      alert('Please select a valid video file.');
    }
  };
  
  const resetState = () => {
      setVideoFile(null);
      if(videoUrl) URL.revokeObjectURL(videoUrl);
      setVideoUrl(null);
      setVideoDuration(0);
      setAnalysisData([]);
      setSelectedSegment(null);
      setSelectionStart(null);
      setIsLoading(false);
      setIsModalOpen(false);
      setZoomDomain(null);
      setCurrentTime(0);
      setIsPlaying(false);
  }

  const handleVideoLoad = useCallback((duration: number) => {
    setIsLoading(true);
    setVideoDuration(duration);
    analyzeVideo(duration).then(data => {
      setAnalysisData(data);
      setIsLoading(false);
    });
  }, []);

  const handleGraphClick = (time: number | null) => {
    if (time === null) {
      setSelectionStart(null);
      return;
    }

    if (!selectionStart) {
      setSelectionStart(time);
      setSelectedSegment(null);
    } else {
      const newSegment = {
        start: Math.min(selectionStart, time),
        end: Math.max(selectionStart, time),
      };
      setSelectedSegment(newSegment);
      if (videoRef.current) {
        videoRef.current.currentTime = newSegment.start;
      }
      setSelectionStart(null);
    }
  };
  
  const handleZoomChange = (domain: { x1: number, x2: number } | null) => {
    if (JSON.stringify(domain) !== JSON.stringify(zoomDomain)) {
        setSelectionStart(null);
        setSelectedSegment(null);
        setZoomDomain(domain);
    }
  };
  
  const handleTimeUpdate = useCallback((time: number) => {
    setCurrentTime(time);
  }, []);
  
  const handlePlay = useCallback(() => setIsPlaying(true), []);
  const handlePause = useCallback(() => setIsPlaying(false), []);

  const playSegment = () => {
    if (selectedSegment && videoRef.current) {
      videoRef.current.currentTime = selectedSegment.start;
      videoRef.current.play();
    }
  };

  const cutSegment = () => {
    if (selectedSegment) {
      setIsModalOpen(true);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time) || time < 0) return '00:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-base-100 text-content-100 font-sans">
      <header className="bg-base-200/50 backdrop-blur-sm border-b border-base-300 p-4 sticky top-0 z-10">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-xl md:text-2xl font-bold text-white">Video Segment Analyzer</h1>
          {videoFile && (
            <button
              onClick={() => document.getElementById('file-upload-hidden')?.click()}
              className="px-4 py-2 text-sm font-medium text-white bg-brand-primary rounded-lg hover:bg-brand-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 focus:ring-brand-secondary transition-colors"
            >
              Change Video
            </button>
          )}
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-8">
        {!videoUrl ? (
          <FileUpload onFileChange={handleFileChange} />
        ) : (
          <div className="flex flex-col gap-8">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
              <div className="lg:col-span-3 bg-base-200 rounded-xl shadow-lg p-4 flex flex-col gap-4">
                <VideoPlayer
                  ref={videoRef}
                  src={videoUrl}
                  segment={selectedSegment}
                  onLoad={handleVideoLoad}
                  onTimeUpdate={handleTimeUpdate}
                  onPlay={handlePlay}
                  onPause={handlePause}
                />
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between p-2 rounded-lg bg-base-300/50">
                   <div className="font-mono text-sm text-content-200 text-center">
                    {selectedSegment ? (
                      `Segment: ${formatTime(selectedSegment.start)} - ${formatTime(selectedSegment.end)}`
                    ) : selectionStart ? (
                      `Start: ${formatTime(selectionStart)} - Click to set end point`
                    ) : (
                      'Click graph to set start & end points'
                    )}
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={playSegment}
                      disabled={!selectedSegment}
                      className="flex items-center gap-2 px-4 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-200 focus:ring-green-500"
                    >
                      <PlayIcon />
                      Play Segment
                    </button>
                    <button
                      onClick={cutSegment}
                      disabled={!selectedSegment}
                      className="flex items-center gap-2 px-4 py-2 text-white bg-brand-primary rounded-lg hover:bg-brand-secondary disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-200 focus:ring-brand-secondary"
                    >
                      <CutIcon />
                      Cut Segment
                    </button>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-2 bg-base-200 rounded-xl shadow-lg p-6 flex flex-col justify-center items-center h-[400px] lg:h-auto">
                <h2 className="text-lg font-semibold text-content-100 mb-4 self-start">Video Activity Graph</h2>
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center h-full text-content-200">
                    <LoadingIcon />
                    <p className="mt-2">Analyzing video...</p>
                  </div>
                ) : (
                  <ActivityGraph 
                    data={analysisData} 
                    onGraphClick={handleGraphClick} 
                    duration={videoDuration} 
                    selectedSegment={selectedSegment}
                    selectionStart={selectionStart}
                    zoomDomain={zoomDomain}
                    onZoomChange={handleZoomChange}
                    currentTime={currentTime}
                    isPlaying={isPlaying}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </main>
      
      {isModalOpen && selectedSegment && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={() => setIsModalOpen(false)}>
          <div className="bg-base-200 rounded-xl p-8 shadow-2xl max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-4">Export Segment</h2>
            <p className="text-content-200 mb-6">
              You have selected a segment from <span className="font-bold text-brand-primary">{formatTime(selectedSegment.start)}</span> to <span className="font-bold text-brand-primary">{formatTime(selectedSegment.end)}</span>.
            </p>
            <p className="text-sm text-gray-400 mb-6">
              In a real application, clicking 'Export' would process and download this video clip. This is a UI demonstration.
            </p>
            <div className="flex justify-end gap-4">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-base-300 rounded-lg hover:bg-gray-600 transition-colors">Cancel</button>
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-secondary transition-colors">Confirm Export</button>
            </div>
          </div>
        </div>
      )}
      <input type="file" id="file-upload-hidden" accept="video/*" onChange={handleFileChange} className="hidden" />
    </div>
  );
}
