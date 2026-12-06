import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <SafeAreaView className="flex-1 bg-100">
      <KeyboardAvoidingView>
        <ScrollView>
          <View className="flex-row items-center justify-center py-10">
            <Text className="text-4xl font-bold text-100">Login</Text>
          </View>

          {/* Welcome Back Section and logo */}
          <View className="items-center justify-center mt-5 py-5">
            <View className="items-center justify-center">
              <View className="h-20 w-20  border rounded-2xl bg-black" />
              <View className="items-center justify-center py-3">
                <Text className="text-3xl mt-2 font-bold text-100-light"> Welcome Back!</Text>
                <Text className="text-lg text-300">
                  Log in to continue your mess management
                </Text>
              </View>
            </View>
          </View>

          {/* Email & password section */}
          <View className="mx-8  py-2">
            <View className=" py-3">
              <Text className="text-lg font-bold text-200">Email</Text>
              <View className="flex-row items-center border border-200-input rounded-md">
                <MaterialCommunityIcons
                  className="pl-3"
                  name="email-outline"
                  size={14}
                />
                <TextInput placeholderTextColor="text-300"
                  placeholder="example@gmail.com"
                  className="flex-1 py-3"
                />
              </View>
            </View>

            <View className="py-2">
              <Text className="text-lg font-bold text-200">Password</Text>

              {/* Input + Eye-Icon*/}
              <View className="flex-row items-center border border-200-input rounded-md">
                <MaterialCommunityIcons
                  className="pl-3"
                  name="lock-outline"
                  size={14}
                />
                <TextInput
                  placeholderTextColor="text-300"
                  placeholder="************"
                  secureTextEntry={!showPassword}
                  className="flex-1 py-3 px-1"
                />

                <TouchableOpacity
                  className="px-4 py-3"
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons
                    name={showPassword ? "eye-outline" : "eye-off-outline"}
                    size={20}
                  />
                </TouchableOpacity>
              </View>
              <View>
                <Text className="text-right text-base  text-100">
                  {" "}
                  Forgot Password?{" "}
                </Text>
                {/* onPress={() => router.push("/forgot-password")} ---- For future*/}
              </View>
            </View>

            {/* Button section */}
            <View className=" py-5">
              <Pressable
                className="bg-black rounded-xl py-4 px-4 mt-5"
                onPress={() => router.replace("/tabs/Home")}
              >
                <Text className="text-center text-lg font-bold text-inverted">
                  Sign In
                </Text>
              </Pressable>
            </View>
            <Text className="text-center text-base text-300">
              Don’t have any account?
              <Text
                className="text-100 font-bold"
                onPress={() => router.push("/signup")}
              >
                {" "}
                Sign Up{" "}
              </Text>
            </Text>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>



      <Pressable
        onPress={toggleTheme}
        className="mx-8 my-5 rounded-xl bg-200 py-4"
      >
        <Text className="text-center text-base font-bold text-100">
          {theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
        </Text>
      </Pressable>



    </SafeAreaView>
  );
};

export default Login;
