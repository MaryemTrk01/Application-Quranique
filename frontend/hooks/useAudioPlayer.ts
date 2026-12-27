import { useCallback, useRef, useEffect, useState } from 'react';
import Sound from 'react-native-sound';

export default function useAudioPlayer() {
  const currentSoundRef = useRef<Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const playAudio = useCallback((audioUrl: string, onEnd: () => void) => {
    if (!audioUrl) {
      setTimeout(onEnd, 0);
      return () => {};
    }

    // Stop any currently playing audio
    if (currentSoundRef.current) {
      currentSoundRef.current.stop();
      currentSoundRef.current.release();
    }

    setIsPlaying(true);

    const sound = new Sound(audioUrl, null, (error) => {
      if (error) {
        console.error('Audio load error:', error);
        setIsPlaying(false);
        setTimeout(onEnd, 0);
        return;
      }

      currentSoundRef.current = sound;
      sound.play((success) => {
        setIsPlaying(false);
        sound.release();
        if (currentSoundRef.current === sound) {
          currentSoundRef.current = null;
        }
        if (success) setTimeout(onEnd, 0);
      });
    });

    return () => {
      sound.stop();
      sound.release();
    };
  }, []);

  const stopAudio = useCallback(() => {
    setIsPlaying(false);

    if (currentSoundRef.current) {
      try {
        // Force stop the audio immediately
        currentSoundRef.current.stop();
        currentSoundRef.current.pause && currentSoundRef.current.pause();
        currentSoundRef.current.setCurrentTime && currentSoundRef.current.setCurrentTime(0);
        currentSoundRef.current.release();
      } catch (error) {
        // Silently handle any errors
      }
      currentSoundRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (currentSoundRef.current) {
        currentSoundRef.current.stop();
        currentSoundRef.current.release();
      }
    };
  }, []);

  return {
    playAudio,
    stopAudio,
    isPlaying,
  };
}