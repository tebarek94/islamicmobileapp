import { SafeAreaView, ScrollView, Text, View } from 'react-native';

import AdminUploadForm from '../components/AdminUploadForm';

const AdminScreen = () => {
  return (
    <SafeAreaView className="flex-1 bg-slate-950">
      <ScrollView className="flex-1 px-5 pt-10" contentContainerStyle={{ paddingBottom: 48 }}>
        <Text className="text-white text-2xl font-bold mb-1">
          Admin Console
        </Text>
        <Text className="text-slate-400 mb-6">
          Authenticate with your Appwrite admin session, then upload optimized
          audio (96–128 kbps) or compressed PDFs for students.
        </Text>
        <View>
          <AdminUploadForm />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AdminScreen;

