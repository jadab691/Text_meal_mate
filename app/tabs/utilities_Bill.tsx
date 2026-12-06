import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';


const utilities_Bill = () => {
  return (
    <SafeAreaView className="flex-1 bg-base">
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }} >
            <View className="mb-5">
              <Pressable className="flex-row items-center border-b-2 border-300-tiny bg-100 px-5 py-10" onPress={() => router.push('./utilities')} >
                <MaterialIcons name="keyboard-arrow-left" size={32} color="#3F3F46"/>
    
                <Text className="ml-3 flex-1 text-center text-xl font-semibold text-100"> Utilities Bill </Text>
                <View className="w-8" />
              </Pressable>
            </View>


        </ScrollView>
    </SafeAreaView>
  )
}

export default utilities_Bill
