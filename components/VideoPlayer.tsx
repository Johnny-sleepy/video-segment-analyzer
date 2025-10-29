
import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { Segment } from '../types';

interface VideoPlayerProps {
  src: string;
  segment: Segment | null;
  onLoad: (duration: number) => void;
  onTimeUpdate: (time: number) => void;
  onPlay: () => void;
  onPause: () => void;
}

const VideoPlayer = forwardRef<HTMLVideoElement, VideoPlayerProps>(({ src, segment, onLoad, onTimeUpdate, onPlay, onPause }, ref) => {
  const localRef = useRef<HTMLVideoElement>(null);

  useImperativeHandle(ref, () => localRef.current as HTMLVideoElement);

  useEffect(() => {
    const video = localRef.current;
    if (!video) return;
    
    const handleTimeUpdate = () => {
      onTimeUpdate(video.currentTime);
      if (segment && video.currentTime >= segment.end) {
        video.pause();
      }
    };
    
    const handleLoadedMetadata = () => {
      onLoad(video.duration);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);


    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
    };
  }, [segment, onLoad, onTimeUpdate, onPlay, onPause]);
  
  return (
    <div className="w-full aspect-video bg-black rounded-lg overflow-hidden">
      <video
        ref={localRef}
        src={src}
        controls
        className="w-full h-full object-contain"
      >
        Your browser does not support the video tag.
      </video>
    </div>
  );
});

export default VideoPlayer;
