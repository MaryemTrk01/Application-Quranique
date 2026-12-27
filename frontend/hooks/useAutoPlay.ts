// hooks/useAutoPlay.ts
import {useState, useEffect} from 'react';

export function useAutoPlay(
  pagesLength: number,
  quranPageRefs: React.MutableRefObject<any[]>,
  flatListRef: React.RefObject<any>,
) {
  const [autoPlay, setAutoPlay] = useState(false);
  const [currentAudioIndex, setCurrentAudioIndex] = useState(0);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);

  const handlePlayNextAudioPage = () => {
    if (currentAudioIndex < pagesLength - 1) {
      const nextIndex = currentAudioIndex + 1;
      setCurrentAudioIndex(nextIndex);
      setCurrentPageIndex(nextIndex);

      if (flatListRef.current) {
        flatListRef.current.scrollToIndex({index: nextIndex, animated: true});
      }
    } else {
      setAutoPlay(false);
    }
  };

  useEffect(() => {
    if (autoPlay && quranPageRefs.current[currentAudioIndex]) {
      quranPageRefs.current[currentAudioIndex].playPage();
    }
  }, [autoPlay, currentAudioIndex, quranPageRefs]);

  return {
    autoPlay,
    setAutoPlay,
    currentAudioIndex,
    setCurrentAudioIndex,
    currentPageIndex,
    setCurrentPageIndex,
    handlePlayNextAudioPage,
  };
}