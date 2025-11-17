import { Pressable, Text, View } from 'react-native';
import { TrackDocument } from '../types/content';
import { formatBytes, formatDuration } from '../utils/fileHelpers';

type Props = {
  track: TrackDocument;
  onPlay: () => void;
  onDownload?: () => void;
};

const TrackCard = ({ track, onPlay, onDownload }: Props) => {
  return (
    <View className="bg-slate-900 rounded-2xl p-4 mb-4 border border-slate-800">
      <Text className="text-white text-lg font-semibold">{track.title}</Text>
      {track.artist ? (
        <Text className="text-sm text-slate-400 mt-1">{track.artist}</Text>
      ) : null}
      <View className="flex-row gap-3 mt-3">
        <View className="px-3 py-1 rounded-full bg-slate-800">
          <Text className="text-xs text-slate-200">
            {formatDuration(track.duration)}
          </Text>
        </View>
        <View className="px-3 py-1 rounded-full bg-slate-800">
          <Text className="text-xs text-slate-200">
            {formatBytes(track.size)}
          </Text>
        </View>
      </View>
      <View className="flex-row gap-3 mt-4">
        <Pressable
          className="flex-1 bg-brand-secondary py-3 rounded-full"
          onPress={onPlay}
        >
          <Text className="text-center text-white font-semibold">Play</Text>
        </Pressable>
        {onDownload ? (
          <Pressable
            className="flex-1 border border-brand-secondary py-3 rounded-full"
            onPress={onDownload}
          >
            <Text className="text-center text-brand-secondary font-semibold">
              Download
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
};

export default TrackCard;

