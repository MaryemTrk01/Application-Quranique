// hooks/useAudioPermission.ts
import {useState, useEffect} from 'react';
import {PermissionsAndroid, Platform} from 'react-native';

export function useAudioPermission() {
  const [audioPermission, setAudioPermission] = useState(false);

  useEffect(() => {
    const requestPermission = async () => {
      if (Platform.OS === 'android') {
        try {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
            {
              title: 'Audio Permission',
              message: 'App needs access to audio files',
              buttonNeutral: 'Ask Me Later',
              buttonNegative: 'Cancel',
              buttonPositive: 'OK',
            },
          );
          setAudioPermission(granted === PermissionsAndroid.RESULTS.GRANTED);
        } catch (error) {
          console.error('Audio permission error:', error);
        }
      } else {
        setAudioPermission(true);
      }
    };

    requestPermission();
  }, []);

  return audioPermission;
}