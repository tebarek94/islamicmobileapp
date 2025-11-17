import { FlatList, Pressable, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { RootStackParamList } from '../navigation/types';
import { useDownloads } from '../hooks/useDownloads';
import { formatBytes } from '../utils/fileHelpers';

const DownloadsScreen = () => {
  const { downloads, removeDownload } = useDownloads();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <FlatList
      className="flex-1 bg-slate-950 px-5 pt-6"
      data={downloads}
      keyExtractor={(item) => item.id}
      ListEmptyComponent={
        <View className="py-20">
          <Text className="text-center text-slate-300 mb-4">
            You have no offline items yet.
          </Text>
          <Pressable
            className="bg-brand-secondary rounded-full py-3 px-6 mx-auto"
            onPress={() => navigation.navigate('MusicList')}
          >
            <Text className="text-white font-semibold">Browse Audio</Text>
          </Pressable>
        </View>
      }
      renderItem={({ item }) => (
        <View className="bg-slate-900 rounded-2xl p-4 mb-4 border border-slate-800">
          <Text className="text-white font-semibold">{item.title}</Text>
          <Text className="text-slate-400 text-xs mt-1">
            {item.type.toUpperCase()} · {formatBytes(item.size)}
          </Text>
          <View className="flex-row justify-end mt-4">
            <Pressable
              className="border border-red-500 rounded-full px-4 py-2"
              onPress={() => removeDownload(item.id)}
            >
              <Text className="text-red-400 text-sm font-semibold">Delete</Text>
            </Pressable>
          </View>
        </View>
      )}
      contentContainerStyle={{ paddingBottom: 48 }}
    />
  );
};

export default DownloadsScreen;

