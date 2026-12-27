import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  FlatList,
  ActivityIndicator,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  Image,
  SafeAreaView,
} from 'react-native';
import axios from 'axios';
import QuranPage from './components/QuranPage';
import SplashScreen from './components/SplashScreen';
import {Page} from './types/QuranTypes';
import Sound from 'react-native-sound';

Sound.setCategory('Playback');

const TOTAL_PAGES = 604;
const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');
const LOCAL_HOST = '10.37.184.103';
const API_URL = `http://${LOCAL_HOST}:3000/api`;
const BUTTON_SIZE = 60;

// Hook audio intégré
const useAudioPlayer = () => {
  const [currentSound, setCurrentSound] = useState<Sound | null>(null);
  const [currentPlaying, setCurrentPlaying] = useState<string | null>(null);

  const playAudio = (audioUrl: string, key: string) => {
    if (currentSound) {
      currentSound.stop(() => {
        currentSound.release();
        setCurrentSound(null);
      });
    }

    const sound = new Sound(audioUrl, '', error => {
      if (error) {
        return;
      }
      sound.play(success => {
        sound.release();
        setCurrentSound(null);
        setCurrentPlaying(null);
      });
    });

    setCurrentSound(sound);
    setCurrentPlaying(key);
  };

  const pauseAudio = () => {
    if (currentSound) {
      try {
        if (currentSound.isPlaying && currentSound.isPlaying()) {
          currentSound.pause();
        } else {
          // Force stop if pause doesn't work
          currentSound.stop();
          currentSound.release();
          setCurrentSound(null);
          setCurrentPlaying(null);
        }
      } catch (error) {
        // Force cleanup on error
        setCurrentSound(null);
        setCurrentPlaying(null);
      }
    }
  };

  const stopAudio = () => {
    if (currentSound) {
      try {
        // Force stop immediately
        currentSound.stop();
        currentSound.pause && currentSound.pause();
        currentSound.setCurrentTime && currentSound.setCurrentTime(0);
        currentSound.release();
      } catch (error) {
        // Silently handle errors
      }
      setCurrentSound(null);
      setCurrentPlaying(null);
    }
  };

  const togglePlayPause = (audioUrl: string, key: string) => {
    if (currentPlaying === key) {
      if (currentSound?.isPlaying()) {
        currentSound.pause();
      } else {
        currentSound?.play();
      }
    } else {
      playAudio(audioUrl, key);
    }
  };

  useEffect(() => {
    return () => {
      if (currentSound) {
        currentSound.release();
      }
    };
  }, []);

  return {
    playAudio,
    pauseAudio,
    stopAudio,
    togglePlayPause,
    currentPlaying,
  };
};

const App: React.FC = () => {
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(true);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  const quranPageRefs = useRef<any[]>([]);
  const flatListRef = useRef<FlatList>(null);
  const {playAudio, stopAudio, pauseAudio, togglePlayPause, currentPlaying} =
    useAudioPlayer();

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const fetchPages = async () => {
      try {
        const pagePromises = Array.from({length: TOTAL_PAGES}, (_, i) =>
          axios.get(`${API_URL}/page/${i + 1}`),
        );
        const responses = await Promise.all(pagePromises);
        const pagesData = responses.map(response => response.data);
        setPages(pagesData);
      } catch (error) {
        // Handle error silently
      } finally {
        setLoading(false);
      }
    };

    if (!showSplash) {
      fetchPages();
    }
  }, [showSplash]);

  const handlePlayNextAudioPage = () => {
    if (currentPageIndex < pages.length - 1) {
      const nextIndex = currentPageIndex + 1;
      setCurrentPageIndex(nextIndex);
      flatListRef.current?.scrollToIndex({index: nextIndex, animated: true});
    }
  };

  if (showSplash) {
    return <SplashScreen />;
  }

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#194885" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={pages}
        horizontal
        inverted
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={event => {
          const index = Math.round(
            event.nativeEvent.contentOffset.x / SCREEN_WIDTH,
          );
          setCurrentPageIndex(index);
        }}
        renderItem={({item, index}) => (
          <View style={{width: SCREEN_WIDTH, height: SCREEN_HEIGHT}}>
            <QuranPage
              ref={el => (quranPageRefs.current[index] = el)}
              pageData={item}
              onPlayNextPage={handlePlayNextAudioPage}
              playAudio={playAudio}
              stopAudio={stopAudio}
              currentPlaying={currentPlaying}
            />
          </View>
        )}
        keyExtractor={(_, index) => index.toString()}
      />

      {/* Bouton Play/Pause Fixe */}
      <TouchableOpacity
        style={[
          styles.circleButton,
          {
            backgroundColor: autoPlay
              ? 'rgba(25, 72, 133, 0.8)'
              : 'rgba(25, 72, 133, 0.23)',
          },
        ]}
        onPress={() => {
          if (autoPlay) {
            setAutoPlay(false);
            stopAudio(); // Force stop audio
          } else {
            setAutoPlay(true);
            if (quranPageRefs.current[currentPageIndex]) {
              quranPageRefs.current[currentPageIndex].playPage();
            }
          }
        }}
        activeOpacity={0.8}>
        <Image
          source={
            autoPlay
              ? require('./assets/Quranpage/pause.png')
              : require('./assets/Quranpage/play.png')
          }
          style={styles.icon}
        />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fdfcfb'},
  loaderContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  circleButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  icon: {
    width: 24,
    height: 24,
    tintColor: '#fff',
  },
});

export default App;
