import { View, Text, Pressable } from "react-native";
import { Link } from "expo-router";

export default function About() {
  return (
    <View className="flex-1 items-center justify-center bg-gray-100">
      <Text className="text-3xl font-bold text-blue-600"> About Page </Text>

      <Text className="mt-3 text-lg text-gray-700">
        This is the About page.
      </Text>

      <Link href="/" asChild>
        <Pressable className="mt-5 rounded-lg bg-green-500 px-6 py-3">
          <Text className="font-bold text-white"> Go Home </Text>
        </Pressable>
      </Link>
    </View>
  );
}