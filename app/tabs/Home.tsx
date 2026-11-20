
import { View, Text, Pressable } from "react-native";
import { Link } from "expo-router";

const Home = () => {
  return (
    <View className="flex-1 items-center justify-center bg-[var(--surface-100)]">

      <Text className="text-3xl font-bold text-[var(--primary-500)]">
        Home Page
      </Text>

      <Text className="mt-3 text-lg text-[var(--text-200)]">
        Tailwind CSS is Working!
      </Text>

      <Link href="../about" asChild>
        <Pressable className="mt-5 rounded-lg bg-[var(--primary-500)] px-6 py-3">
          <Text className="font-bold text-white">
            Go to About
          </Text>
        </Pressable>
      </Link>

    </View>
  );
};

export default Home;
