import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  StatusBar,
  Image,
  PermissionsAndroid,
  Platform,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Geolocation from '@react-native-community/geolocation';
import {CalculationMethod, PrayerTimes, Coordinates, Madhab} from 'adhan';
import moment from 'moment';
import {useNavigation} from '@react-navigation/native';

interface Props {
  onNavigateToQuran: () => void;
  navigation?: any; // Add this line or better, use proper navigation types from your stack
}

interface PrayerTime {
  name: string;
  time: string;
  date: Date;
}

const PrayerTimesScreen = ({onNavigateToQuran, navigation}: Props) => {
  const [currentDate, setCurrentDate] = useState('');
  const [prayerTimes, setPrayerTimes] = useState<PrayerTime[]>([]);
  const [nextPrayer, setNextPrayer] = useState<{name: string; time: string}>({
    name: '',
    time: '',
  });
  const [location, setLocation] = useState({
    latitude: 36.8065,
    longitude: 10.1815,
  });
  const [locationError, setLocationError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState('00:00:00');
  const [isLoading, setIsLoading] = useState(true);

  // Request location permission (Android only)
  const requestLocationPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true;
  };

  // Format prayer time to 12-hour format
  const formatPrayerTime = (date: Date) => {
    return moment(date).format('h:mm');
  };

  // Get default prayer times as fallback
  const getDefaultPrayerTimes = (): PrayerTime[] => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return [
      {name: 'Fajr', time: '5:30 AM', date: new Date(now.setHours(5, 30))},
      {name: 'Dhuhr', time: '12:30 PM', date: new Date(now.setHours(12, 30))},
      {name: 'Asr', time: '3:30 PM', date: new Date(now.setHours(15, 30))},
      {name: 'Maghrib', time: '6:30 PM', date: new Date(now.setHours(18, 30))},
      {name: 'Isha', time: '8:00 PM', date: new Date(now.setHours(20, 0))},
    ];
  };

  // Update remaining time countdown
  const updateRemainingTime = (diff: number) => {
    const totalSeconds = Math.floor(diff / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const format = (num: number) => num.toString().padStart(2, '0');
    setCountdown(`${format(hours)}:${format(minutes)}:${format(seconds)}`);
  };

  // Calculate next prayer and remaining time
  const calculateNextPrayer = (times: PrayerTime[]) => {
    const now = new Date();
    let nextPrayer = null;
    let smallestDiff = Infinity;

    times.forEach(prayer => {
      const diff = prayer.date.getTime() - now.getTime();
      if (diff > 0 && diff < smallestDiff) {
        smallestDiff = diff;
        nextPrayer = prayer;
      }
    });

    if (nextPrayer) {
      setNextPrayer({name: nextPrayer.name, time: nextPrayer.time});
      updateRemainingTime(smallestDiff);
    }
  };

  // Calculate prayer times based on location
  const calculatePrayerTimes = (coords: {
    latitude: number;
    longitude: number;
  }) => {
    try {
      const coordinates = new Coordinates(coords.latitude, coords.longitude);
      const params = CalculationMethod.MuslimWorldLeague();
      params.madhab = Madhab.Shafi;

      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Calculate both today and tomorrow at once
      const todayTimes = new PrayerTimes(coordinates, today, params);
      const tomorrowFajr = new PrayerTimes(coordinates, tomorrow, params).fajr;

      const formattedTimes: PrayerTime[] = [
        {
          name: 'Fajr',
          time: formatPrayerTime(todayTimes.fajr),
          date: todayTimes.fajr,
        },
        {
          name: 'Dhuhr',
          time: formatPrayerTime(todayTimes.dhuhr),
          date: todayTimes.dhuhr,
        },
        {
          name: 'Asr',
          time: formatPrayerTime(todayTimes.asr),
          date: todayTimes.asr,
        },
        {
          name: 'Maghrib',
          time: formatPrayerTime(todayTimes.maghrib),
          date: todayTimes.maghrib,
        },
        {
          name: 'Isha',
          time: formatPrayerTime(todayTimes.isha),
          date: todayTimes.isha,
        },
      ];

      setPrayerTimes(formattedTimes);
      calculateNextPrayer(formattedTimes);
    } catch (error) {
      console.error('Error calculating prayer times:', error);
      const defaultTimes = getDefaultPrayerTimes();
      setPrayerTimes(defaultTimes);
      calculateNextPrayer(defaultTimes);
    }
  };

  // Countdown timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (prayerTimes.length > 0) {
      // Initial calculation
      calculateNextPrayer(prayerTimes);

      // Update every second
      interval = setInterval(() => {
        calculateNextPrayer(prayerTimes);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [prayerTimes]);

  // Get current date
  useEffect(() => {
    const formatDate = () => {
      const now = new Date();
      setCurrentDate(
        now.toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
      );
    };

    formatDate();
    const interval = setInterval(formatDate, 60000);
    return () => clearInterval(interval);
  }, []);

  // Get location and calculate prayer times
  useEffect(() => {
    const getLocationAndCalculate = async () => {
      setIsLoading(true);
      const hasPermission = await requestLocationPermission();

      if (hasPermission) {
        Geolocation.getCurrentPosition(
          position => {
            const newLocation = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            };
            setLocation(newLocation);
            calculatePrayerTimes(newLocation);
            setIsLoading(false);
          },
          error => {
            setLocationError(error.message);
            calculatePrayerTimes(location);
            setIsLoading(false);
          },
          {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 5 * 60 * 1000,
          },
        );
      } else {
        calculatePrayerTimes(location);
        setIsLoading(false);
      }
    };

    getLocationAndCalculate();
  }, []);

  const surahs = [
    {
      number: 1,
      name: 'Al-Fatihah',
      translation: 'The Opening',
      verses: 7,
      arabic: 'الفاتحة',
    },
    {
      number: 2,
      name: 'Al-Baqarah',
      translation: 'The Cow',
      verses: 286,
      arabic: 'البقرة',
    },
    {
      number: 3,
      name: "Ali 'Imran",
      translation: 'Family of Imran',
      verses: 200,
      arabic: 'آل عمران',
    },
    {
      number: 4,
      name: 'An-Nisa',
      translation: 'The Women',
      verses: 176,
      arabic: 'النساء',
    },
  ];
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E8EAF0" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity>
          <Image
            source={require('../assets/Home/icons8-menu-48.png')} // Update with your actual path
            style={styles.menuIcon}
          />
        </TouchableOpacity>

        <Image
          source={require('../assets/Home/tarteel_logo.png')} // Update with your logo path
          style={styles.logoImage}
          resizeMode="contain"
        />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Greeting Section */}
        <View style={styles.greetingSection}>
          <View style={styles.greetingRow}>
            <View>
              <Text style={styles.greeting}>Assalamu Alaikum</Text>
              <Text style={styles.date}>
                {currentDate || 'Loading date...'}
              </Text>
            </View>
            <Image
              source={require('../assets/Home/Capture_d_écran_2025-08-06_113306-removebg-preview.png')}
              style={styles.basmalahImage}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* Prayer Times Section */}
        <View style={styles.prayerSection}>
          <Text style={styles.sectionTitle}>Prayer Times</Text>

          {/* Next Prayer Card */}
          <View style={styles.nextPrayerCard}>
            <View style={styles.nextPrayerLeft}>
              <View style={styles.iconCircle}>
                <Image
                  source={require('../assets/Home/icons8-mosque-24.png')}
                  style={styles.mosqueIcon}
                />
              </View>
              <View>
                <Text style={styles.nextPrayerTitle}>Next Prayer</Text>
                <Text style={styles.nextPrayerSubtitle}>Remaining time</Text>
              </View>
            </View>
            <View style={styles.nextPrayerRight}>
              <Text style={styles.nextPrayerName}>{nextPrayer.name}</Text>
              <Text style={styles.nextPrayerTime}>{countdown}</Text>
            </View>
          </View>

          {/* Prayer Times Grid */}
          <View style={styles.prayerGrid}>
            {prayerTimes.map((prayer, index) => (
              <View
                key={index}
                style={[
                  styles.prayerCard,
                  prayer.name === nextPrayer.name && styles.currentPrayerCard,
                ]}>
                <Text
                  style={[
                    styles.prayerName,
                    prayer.name === nextPrayer.name && styles.currentPrayerText,
                  ]}>
                  {prayer.name}
                </Text>
                <Text
                  style={[
                    styles.prayerTime,
                    prayer.name === nextPrayer.name && styles.currentPrayerText,
                  ]}>
                  {prayer.time.replace(' AM', '').replace(' PM', '')}{' '}
                </Text>
                {prayer.name === nextPrayer.name && (
                  <View style={styles.currentLabelContainer}>
                    <Text style={styles.currentLabel}>current</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Quick Access Icons */}
        <View style={styles.quickAccessSection}>
          <TouchableOpacity
            style={styles.quickAccessItem}
            onPress={onNavigateToQuran}>
            <View style={styles.quickAccessIcon}>
              <Image
                source={require('../assets/Home/icons8-open-book-24.png')}
                style={styles.quickAccessImage}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.quickAccessText}>Quran</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAccessItem}
            onPress={() => navigation.navigate('Qibla')} // Add this navigation
          >
            <View style={styles.quickAccessIcon}>
              <Image
                source={require('../assets/Home/icons8-map-32.png')}
                style={styles.quickAccessImage}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.quickAccessText}>Qibla</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.topContainer}>
          {/* Tab Navigation */}
          <View style={styles.tabNavigation}>
            <TouchableOpacity style={styles.tab}>
              <Text style={[styles.tabText, styles.activeTabText]}>Surah</Text>
              <View style={styles.underline} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.tab}>
              <Text style={styles.tabText}>Juz</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tab}>
              <Text style={styles.tabText}>Tafsir</Text>
            </TouchableOpacity>
          </View>
          {/* Divider line */}
          <View style={styles.divider} />

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Image
              source={require('../assets/Home/icons8-search-30.png')} // 👈 put your search image in assets folder
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search surah or ayah..."
              placeholderTextColor="#718096"
            />
          </View>
        </View>

        {/* Surah List */}
        <View style={styles.surahSection}>
          <Text style={styles.sectionTitle}>Surah List</Text>

          {surahs.map(surah => (
            <TouchableOpacity key={surah.number} style={styles.surahItem}>
              <View style={styles.surahLeft}>
                <View style={styles.surahNumber}>
                  <Text style={styles.surahNumberText}>{surah.number}</Text>
                </View>
                <View style={styles.surahInfo}>
                  <Text style={styles.surahName}>{surah.name}</Text>
                  <Text style={styles.surahDetails}>
                    {surah.translation} • {surah.verses} Verses
                  </Text>
                </View>
              </View>
              <Text style={styles.surahArabic}>{surah.arabic}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8EAF0',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between', // This pushes items to opposite sides
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 11,
    backgroundColor: '#E8EAF0',
  },
  menuIcon: {
    width: 26,
    height: 26,
  },
  logoImage: {
    width: 70,
    height: 50,
  },

  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  greetingSection: {
    marginBottom: 0.5,
  },
  greetingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start', // Align items to top
  },
  greeting: {
    fontSize: 18,
    fontFamily: 'Roboto-Regular',
    color: '#194885',
    marginBottom: 4,
    lineHeight: 20,
  },
  date: {
    fontSize: 12,
    fontFamily: 'Roboto-Regular',
    color: '#6B7280',
    lineHeight: 20,
  },
  basmalahImage: {
    width: 70, // Adjust based on your image dimensions
    height: 60, // Adjust based on your image dimensions
  },

  prayerSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Roboto-Medium',
    color: '#194885',
    marginBottom: 15,
    fontWeight: 'bold',
    lineHeight: 24,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(25, 72, 133, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 3,
  },
  mosqueIcon: {
    width: 24,
    height: 24,
  },
  prayerTextContainer: {
    marginLeft: 7, // Added for better spacing
  },
  nextPrayerCard: {
    width: '100%', // But never exceeds 328px
    height: 65,
    backgroundColor: 'rgba(255, 255, 255, 0.9)', // White with 90% opacity
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 11,
    shadowColor: 'rgba(0, 0, 0, 0.1)', // Black with 10% opacity
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 1, // Set to 1 since opacity is in shadowColor
    shadowRadius: 4,
    elevation: 3, // Keep elevation for Android
  },
  nextPrayerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nextPrayerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
    marginLeft: 12,
  },
  nextPrayerSubtitle: {
    fontSize: 12,
    color: '#718096',
    marginLeft: 12,
  },
  nextPrayerRight: {
    alignItems: 'flex-end',
  },
  nextPrayerName: {
    fontSize: 16,
    fontFamily: 'Roboto-Medium',
    lineHeight: 24,
    fontWeight: '600',
    color: '#194885',
    fontWeight: 'bold',
  },
  nextPrayerTime: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: 'bold',
    fontFamily: 'Roboto-Medium',
    color: 'rgba(51, 51, 51, 0.63)',
  },
  prayerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  prayerCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 1, // Reduced padding to fit content in smaller card
    width: 65, // Fixed width as requested
    height: 82, // Fixed height as requested
    alignItems: 'center',
    justifyContent: 'center', // Centers content vertically
    marginBottom: 1,
    shadowColor: '#000000', // Black color
    shadowOffset: {
      width: 0, // X position
      height: 1, // Y position
    },
    shadowOpacity: 0.1, // 10% opacity (0.1 = 10%)
    shadowRadius: 3, // Blur radius
    elevation: 2, // Android elevation (optional)
    marginHorizontal: -4, // Adds small horizontal spacing between cards
  },
  currentPrayerCard: {
    backgroundColor: '#194885',
  },
  prayerName: {
    fontSize: 14,
    fontFamily: 'Roboto-Regular',
    color: '#6B7280',
    marginBottom: 4,
    lineHeight: 20,
  },
  prayerTime: {
    fontSize: 17,
    fontWeight: '600',
    fontFamily: 'Roboto-Medium',
    fontWeight: 'bold',
    color: '#194885',
  },
  currentLabelContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)', // White with 20% opacity
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: -3,
    marginTop: 2,
  },
  currentLabel: {
    fontSize: 10,
    color: 'white',
  },
  currentPrayerText: {
    color: 'white',
  },
  quickAccessSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 14,
  },
  quickAccessItem: {
    alignItems: 'center',
  },
  quickAccessIcon: {
    backgroundColor: 'white',
    borderRadius: 30,
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000000', // Black color
    shadowOffset: {
      width: 0, // X position
      height: 1, // Y position
    },
    shadowOpacity: 0.12, // 12% opacity
    shadowRadius: 3, // Blur radius
    elevation: 3, // Android equivalent (optional)
  },
  quickAccessText: {
    fontSize: 14,
    color: '#2D3748',
    fontWeight: '500',
  },
  quickAccessImage: {
    width: 30, // adjust size as needed
    height: 30, // adjust size as needed
  },
  topContainer: {
    backgroundColor: 'white',
    width: 390,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  tabNavigation: {
    flexDirection: 'row',
    marginBottom: 0,
  },

  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },

  tabText: {
    fontSize: 15,
    color: '#4A5568',
    fontWeight: '500',
  },

  activeTabText: {
    color: '#2B6CB0', // Blue color like in screenshot
    fontWeight: '600',
  },

  underline: {
    marginTop: 4,
    height: 2,
    width: '40%',
    backgroundColor: '#2B6CB0',
    borderRadius: 2,
  },
  divider: {
    height: 0.8, // thin line
    backgroundColor: 'rgba(0,0,0,0.17)', // black with 17% opacity
    marginVertical: 10, // optional spacing above and below
    width: 390,
    alignSelf: 'center',
    marginTop: 8,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E1E7EF', // Light gray background
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  searchIcon: {
    width: 20, // 👈 instead of `size` in Ionicons
    height: 20,
    tintColor: '#718096', // 👈 same as `color` (works only with PNG/SVG monochrome images)
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#2D3748',
  },

  surahSection: {
    marginBottom: 20,
  },
  surahItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  surahLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  surahNumber: {
    backgroundColor: '#EDF2F7',
    borderRadius: 20,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  surahNumberText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4299E1',
  },
  surahInfo: {
    flex: 1,
  },
  surahName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 2,
  },
  surahDetails: {
    fontSize: 12,
    color: '#718096',
  },
  surahArabic: {
    fontSize: 18,
    color: '#4299E1',
    fontWeight: 'bold',
  },
});

export default PrayerTimesScreen;
