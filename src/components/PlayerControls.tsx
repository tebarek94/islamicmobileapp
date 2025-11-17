import { View, Text, Pressable } from 'react-native';
import Slider from '@react-native-community/slider';
import { usePlayerStore } from '../hooks/usePlayer';
import { formatDuration } from '../utils/fileHelpers';

export const PlayerControls = () => {
  const { progress, duration, togglePlay, seekTo, isPlaying } = usePlayerStore();

  return (
    <View className="w-full gap-4">
      <Slider
        minimumValue={0}
        maximumValue={duration || 1}
        minimumTrackTintColor="#1d4ed8"
        maximumTrackTintColor="#94a3b8"
        thumbTintColor="#f59e0b"
        value={progress}
        onSlidingComplete={(value) => seekTo(value)}
      />
      <View className="flex-row justify-between">
        <Text className="text-slate-100 text-xs">
          {formatDuration(progress / 1000)}
        </Text>
        <Text className="text-slate-100 text-xs">
          {formatDuration((duration ?? 0) / 1000)}
        </Text>
      </View>
      <Pressable
        className="bg-brand-secondary rounded-full py-3"
        onPress={togglePlay}
      >
        <Text className="text-white text-center font-semibold">
          {isPlaying ? 'Pause' : 'Play'}
        </Text>
      </Pressable>
    </View>
  );
};

