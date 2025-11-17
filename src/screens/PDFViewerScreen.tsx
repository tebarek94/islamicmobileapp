import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActivityIndicator, SafeAreaView, Text, View } from 'react-native';
import Pdf from 'react-native-pdf';

import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'PDFViewer'>;

const PDFViewerScreen = ({ route }: Props) => {
  const { pdf } = route.params;

  if (!pdf.downloadUrl) {
    return (
      <SafeAreaView className="flex-1 bg-slate-950 items-center justify-center px-6">
        <Text className="text-white text-center">
          This PDF does not have a download URL yet. Please try again later.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-950">
      <Pdf
        source={{ uri: pdf.downloadUrl, cache: true }}
        trustAllCerts={false}
        renderActivityIndicator={() => (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color="#f59e0b" />
          </View>
        )}
        style={{ flex: 1 }}
      />
    </SafeAreaView>
  );
};

export default PDFViewerScreen;

