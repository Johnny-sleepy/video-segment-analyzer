import type { AnalysisDataPoint } from '../types';

// This is a mock analysis function. In a real-world application, this would
// involve a more complex process, potentially on a server with tools like FFmpeg,
// to detect scene changes, motion, or other interesting features.
export const analyzeVideo = (duration: number): Promise<AnalysisDataPoint[]> => {
  return new Promise(resolve => {
    // Simulate network delay and processing time
    setTimeout(() => {
      const data: AnalysisDataPoint[] = [];
      // Aim for 1 data point per second, with a max of 1200 points for performance.
      // This provides good resolution for videos up to 20 minutes, and reasonable
      // resolution for much longer videos.
      const points = Math.min(Math.floor(duration), 1200); 

      if (points === 0) {
        resolve([]);
        return;
      }

      for (let i = 0; i <= points; i++) {
        const time = (i / points) * duration;
        
        // Generate some fluctuating "activity" data
        const activity = 
          (Math.sin(time / (duration / 20)) + 1) * 20 + // Slow wave
          (Math.cos(time / (duration / 50)) + 1) * 15 + // Medium wave
          Math.random() * 15 + // Noise
          (Math.random() > 0.95 ? Math.random() * 50 : 0); // Random spikes for "major events"
          
        data.push({ time, activity: Math.max(0, activity) });
      }
      resolve(data);
    }, 1500); // Simulate 1.5 second analysis time
  });
};
