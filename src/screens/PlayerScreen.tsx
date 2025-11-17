import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { Pressable, SafeAreaView, Text, View } from 'react-native';

import { RootStackParamList } from '../navigation/types';
import { usePlayerStore } from '../hooks/usePlayer';
import { PlayerControls } from '../components/PlayerControls';
import { formatBytes, formatDuration } from '../utils/fileHelpers';

type Props = NativeStackScreenProps<RootStackParamList, 'Player'>;

const PlayerScreen = ({ route, navigation }: Props) => {
  const trackParam = route.params?.track;
  const { currentTrack, loadTrack, unload } = usePlayerStore();

  useEffect(() => {
    if (trackParam) {
      loadTrack(trackParam).catch((error) =>
        console.warn('[Player] failed to load track', error),
      );
    }
    return () => {
      unload().catch(() => null);
    };
  }, [trackParam?.storageFileId]);

  const track = currentTrack ?? trackParam;

  if (!track) {
    return (
      <SafeAreaView className="flex-1 bg-slate-950 items-center justify-center px-6">
        <Text className="text-white text-lg font-semibold mb-3">
          No track selected
        </Text>
        <Pressable
          className="bg-brand-secondary px-6 py-3 rounded-full"
          onPress={() => navigation.navigate('MusicList')}
        >
          <Text className="text-white font-semibold">Browse Audio</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-950 px-5 pt-10">
      <View className="flex-1">
        <View className="mb-10">
          <Text className="text-slate-400 uppercase text-xs mb-2">
            Now Playing
          </Text>
          <Text className="text-white text-3xl font-bold">{track.title}</Text>
          {track.artist ? (
            <Text className="text-slate-300 mt-2">{track.artist}</Text>
          ) : null}
          <View className="flex-row gap-3 mt-4">
            <Text className="text-slate-400">
              {formatDuration(track.duration)}
            </Text>
            <Text className="text-slate-600">•</Text>
            <Text className="text-slate-400">{formatBytes(track.size)}</Text>
          </View>
        </View>
        <PlayerControls />
      </View>
    </SafeAreaView>
  );
};

export default PlayerScreen;

