import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, View } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { fetchTracks } from '../api/contentService';
import { TrackDocument } from '../types/content';
import { RootStackParamList } from '../navigation/types';
import TrackCard from '../components/TrackCard';
import { useDownloadStore } from '../hooks/useDownloads';

const MusicListScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [tracks, setTracks] = useState<TrackDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const downloadStore = useDownloadStore();

  const loadTracks = async () => {
    setLoading(true);
    try {
      const docs = await fetchTracks();
      setTracks(docs);
    } catch (error) {
      console.warn('[MusicList] Failed to fetch tracks', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTracks();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTracks();
    setRefreshing(false);
  };

  if (loading && !refreshing) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-950">
        <ActivityIndicator color="#f59e0b" />
      </View>
    );
  }

  return (
    <FlatList
      className="flex-1 bg-slate-950 px-5 pt-6"
      data={tracks}
      keyExtractor={(item) => item.$id ?? item.storageFileId}
      renderItem={({ item }) => (
        <TrackCard
          track={item}
          onPlay={() => navigation.navigate('Player', { track: item })}
          onDownload={
            item.downloadUrl
              ? () =>
                  downloadStore.downloadFile({
                    id: item.$id ?? item.storageFileId,
                    title: item.title,
                    type: 'audio',
                    remoteUrl: item.downloadUrl ?? '',
                    size: item.size,
                  })
              : undefined
          }
        />
      )}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#f59e0b"
        />
      }
      contentContainerStyle={{ paddingBottom: 48 }}
    />
  );
};

export default MusicListScreen;

