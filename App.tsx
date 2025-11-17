import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { Audio } from 'expo-av';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { TailwindProvider } from 'nativewind';

import HomeScreen from './src/screens/HomeScreen';
import MusicListScreen from './src/screens/MusicListScreen';
import PlayerScreen from './src/screens/PlayerScreen';
import PDFViewerScreen from './src/screens/PDFViewerScreen';
import DownloadsScreen from './src/screens/DownloadsScreen';
import AdminScreen from './src/screens/AdminScreen';
import { RootStackParamList } from './src/navigation/types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#020617',
    text: '#f8fafc',
  },
};

export default function App() {
  useEffect(() => {
    Audio.setAudioModeAsync({
      staysActiveInBackground: true,
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: false,
      playThroughEarpieceAndroid: false,
    }).catch((error) => console.warn('[Audio] setup failed', error));
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <TailwindProvider>
        <NavigationContainer theme={navTheme}>
          <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerStyle: { backgroundColor: '#020617' },
              headerTintColor: '#f8fafc',
              contentStyle: { backgroundColor: '#020617' },
            }}
          >
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ title: 'Ibnu Abas Mesjed' }}
            />
            <Stack.Screen
              name="MusicList"
              component={MusicListScreen}
              options={{ title: 'Lectures & Nasheeds' }}
            />
            <Stack.Screen
              name="Player"
              component={PlayerScreen}
              options={{ title: 'Now Playing' }}
            />
            <Stack.Screen
              name="PDFViewer"
              component={PDFViewerScreen}
              options={{ title: 'PDF Viewer' }}
            />
            <Stack.Screen
              name="Downloads"
              component={DownloadsScreen}
              options={{ title: 'Offline Downloads' }}
            />
            <Stack.Screen
              name="Admin"
              component={AdminScreen}
              options={{ title: 'Admin Console' }}
            />
          </Stack.Navigator>
          <StatusBar style="light" />
        </NavigationContainer>
      </TailwindProvider>
    </GestureHandlerRootView>
  );
}
