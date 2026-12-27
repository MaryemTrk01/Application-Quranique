import React, {useState, useImperativeHandle, forwardRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  PixelRatio,
  TouchableOpacity,
} from 'react-native';
import {Page} from '../types/QuranTypes';

const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');
const scaleFont = (size: number) =>
  PixelRatio.roundToNearestPixel(size * (SCREEN_WIDTH / 375));

const LOCAL_HOST = '10.37.184.103';
const API_URL = `http://${LOCAL_HOST}:3000/api`;

interface Props {
  pageData: Page;
  onPlayNextPage?: () => void;
  playAudio?: (audioUrl: string, key: string) => void;
  stopAudio?: () => void;
  currentPlaying?: string | null;
}

const QuranPage = forwardRef(
  (
    {pageData, onPlayNextPage, playAudio, stopAudio, currentPlaying}: Props,
    ref,
  ) => {
    const [currentAyah, setCurrentAyah] = useState<{
      surahNum: number;
      ayahNum: number;
    } | null>(null);

    const isPlaying = !!currentPlaying;

    // Determine current ayah from currentPlaying key
    const getCurrentAyahFromPlaying = () => {
      if (!currentPlaying) return null;
      const parts = currentPlaying.split('_');
      if (parts.length === 2) {
        return {
          surahNum: parseInt(parts[0]),
          ayahNum: parseInt(parts[1]),
        };
      }
      return null;
    };

    const playingAyah = getCurrentAyahFromPlaying();

    const playAyahsSequentially = (
      ayahs: {surahNum: number; ayahNum: number}[],
    ) => {
      const playNext = (index = 0) => {
        if (index >= ayahs.length) {
          setCurrentAyah(null);
          if (onPlayNextPage) onPlayNextPage();
          return;
        }

        const ayah = ayahs[index];
        const audioUrl = `${API_URL}/audio/${ayah.surahNum}/${ayah.ayahNum}`;
        const audioKey = `${ayah.surahNum}_${ayah.ayahNum}`;
        setCurrentAyah(ayah);

        if (playAudio) {
          playAudio(audioUrl, audioKey);
          // Set a timeout to play next after estimated duration
          setTimeout(() => {
            setCurrentAyah(null);
            playNext(index + 1);
          }, 3000); // Adjust timing as needed
        }
      };

      playNext(0);
    };

    const getAllAyahs = (data: Page) => {
      return data.surahs.flatMap(surah =>
        surah.ayahs.map(ayah => ({
          surahNum: surah.surahNum,
          ayahNum: ayah.ayahNum,
        })),
      );
    };

    // Expose methods to parent
    useImperativeHandle(ref, () => ({
      playPage: () => {
        if (isPlaying && stopAudio) {
          stopAudio();
          setCurrentAyah(null);
        }
        playAyahsSequentially(getAllAyahs(pageData));
      },
      playPageFromData: (newPageData: Page) => {
        if (isPlaying && stopAudio) {
          stopAudio();
          setCurrentAyah(null);
        }
        playAyahsSequentially(getAllAyahs(newPageData));
      },
      stopAudio: () => {
        if (stopAudio) {
          stopAudio();
        }
        setCurrentAyah(null);
      },
    }));

    const handlePlayAyah = (surahNum: number, ayahNum: number) => {
      if (
        isPlaying &&
        currentAyah?.surahNum === surahNum &&
        currentAyah?.ayahNum === ayahNum
      ) {
        if (stopAudio) {
          stopAudio();
        }
        setCurrentAyah(null);
        return;
      }

      const audioUrl = `${API_URL}/audio/${surahNum}/${ayahNum}`;
      const audioKey = `${surahNum}_${ayahNum}`;
      setCurrentAyah({surahNum, ayahNum});

      if (playAudio) {
        playAudio(audioUrl, audioKey);
      }
    };

    const allWords = pageData.surahs.flatMap(surah =>
      surah.ayahs.flatMap(ayah =>
        ayah.words.map(word => ({
          ...word,
          ayahNum: ayah.ayahNum,
          surahNum: surah.surahNum,
        })),
      ),
    );

    const lines: {[lineNumber: number]: typeof allWords} = {};
    allWords.forEach(word => {
      if (!lines[word.lineNumber]) lines[word.lineNumber] = [];
      lines[word.lineNumber].push(word);
    });

    const sortedLineNumbers = Object.keys(lines)
      .map(Number)
      .sort((a, b) => a - b);

    const pageFontFamily = 'qaloon.10';

    // Basmala Logic
    const surahNum = pageData.surahs[0].surahNum;
    const isFirstPageOfSurah = pageData.surahs[0].ayahs[0]?.ayahNum === 1;

    const shouldShowBasmala =
      isFirstPageOfSurah && surahNum !== 1 && surahNum !== 9;

    const isBasmalaHighlighted =
      shouldShowBasmala &&
      playingAyah?.surahNum === surahNum &&
      playingAyah?.ayahNum === 1;

    return (
      <View style={styles.page}>
        {/* Basmala */}
        {shouldShowBasmala && (
          <View style={styles.basmalaContainer}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => handlePlayAyah(surahNum, 1)}>
              <Text
                style={[
                  styles.basmala,
                  {fontFamily: pageFontFamily},
                  isBasmalaHighlighted && styles.highlightedBasmala,
                ]}>
                بِسْمِ ٱللّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Lines with words */}
        {sortedLineNumbers.map(lineNum => (
          <View key={lineNum} style={styles.ayahLine}>
            {lines[lineNum].map(word => {
              const isHighlighted =
                playingAyah?.surahNum === word.surahNum &&
                playingAyah?.ayahNum === word.ayahNum;

              return (
                <React.Fragment key={word.code}>
                  {word.text !== null && (
                    <TouchableOpacity
                      onPress={() =>
                        handlePlayAyah(word.surahNum!, word.ayahNum!)
                      }
                      activeOpacity={0.6}>
                      <Text
                        style={[
                          styles.word,
                          {fontFamily: pageFontFamily, fontSize: scaleFont(19)},
                          isHighlighted && styles.highlightedWord,
                        ]}>
                        {word.text}
                      </Text>
                    </TouchableOpacity>
                  )}
                </React.Fragment>
              );
            })}
          </View>
        ))}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  page: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: '#C4CFDF',
    paddingHorizontal: SCREEN_WIDTH * 0.02,
    paddingVertical: SCREEN_HEIGHT * 0.01,
    justifyContent: 'center',
  },
  ayahLine: {
    flexDirection: 'row-reverse',
    flexWrap: 'nowrap',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SCREEN_HEIGHT * 0.01,
  },
  word: {
    color: '#000',
    marginHorizontal: 1,
    lineHeight: scaleFont(40),
    writingDirection: 'rtl',
    textAlign: 'center',
    flexShrink: 1,
  },
  highlightedWord: {
    backgroundColor: 'rgba(98, 91, 91, 0.26)',
    borderRadius: 3,
  },
  basmala: {
    fontSize: scaleFont(23),
    color: '#000',
    textAlign: 'center',
    marginVertical: SCREEN_HEIGHT * 0.02,
  },
  basmalaContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  highlightedBasmala: {
    backgroundColor: 'rgba(98, 91, 91, 0.26)',
    borderRadius: 5,
    paddingHorizontal: 10,
  },
});

export default React.memo(QuranPage);
