
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";

import { useTheme } from "../../context/ThemeContext";

import ProfileIcon from "../../assets/icons/profile.svg";
import SettingIcon from "../../assets/icons/setting.svg";
import InfocircleIcon from "../../assets/icons/info-circle.svg";
import LogoutIcon from "../../assets/icons/logout.svg";

type MenuItemProps = {
  title: string;
  onPress: () => void;
  Icon: React.ComponentType<any>;
  iconColor: string;
};

const ProfileMenuItem = ({
  title,
  onPress,
  Icon,
  iconColor,
}: MenuItemProps) => {
  return (
    <View className="px-5 py-2">
      <Pressable
        className="flex-row items-center rounded-2xl border-2 px-4 py-5 bg-100 border-100"
        onPress={onPress}
      >
        <Icon width={24} height={24} color={iconColor} />

        <Text className="ml-3 flex-1 text-xl font-normal text-200">
          {title}
        </Text>

        <MaterialIcons
          name="keyboard-arrow-right"
          size={32}
          color={iconColor}
        />
      </Pressable>
    </View>
  );
};

const Profile = () => {
  const [profileImage] = useState<string | null>(null);

  const { theme } = useTheme();

  const isDark = theme === "dark";

  const iconColor = isDark ? "#FAFAFA" : "#18181B";
  const logoutColor = isDark ? "#F871A0" : "#C20E4D";

  // Logout Function
  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Logout",
        style: "destructive",
        onPress: () => router.replace("/"),
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-base">
      <ScrollView
        className="flex-1 bg-base"
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 bg-base">

          {/* Profile Header */}
          <View className="items-center justify-center rounded-b-3xl border-b-2 border-x-2 py-10 shadow-xl/20 bg-100 border-300-tiny">

            {/* Profile Image */}
            <View className="h-36 w-36 items-center justify-center overflow-hidden rounded-full border-2 bg-[#FFFAE2]">
              {profileImage ? (
                <Image
                  source={{ uri: profileImage }}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              ) : (
                <MaterialIcons
                  name="person"
                  size={85}
                  color="#A1A1AA"
                />
              )}
            </View>

            <Text className="pt-10 text-2xl font-bold text-100">
              Mahbubur Rahman Rahi
            </Text>
          </View>

          {/* Profile Menu */}
          <View className="py-10">

            <ProfileMenuItem
              title="Profile Information"
              Icon={ProfileIcon}
              iconColor={iconColor}
              onPress={() => router.push("/tabs/profile_info")}
            />

            <ProfileMenuItem
              title="Settings"
              Icon={SettingIcon}
              iconColor={iconColor}
              onPress={() => router.push("/tabs/setting")}
            />

            <ProfileMenuItem
              title="About App"
              Icon={InfocircleIcon}
              iconColor={iconColor}
              onPress={() => router.push("/tabs/about")}
            />

            {/* Logout */}
            <Pressable
              className="m-10 flex-row items-center justify-center"
              onPress={handleLogout}
            >
              <LogoutIcon
                width={24}
                height={24}
                color={logoutColor}
              />

              <Text
                className="ml-3 font-medium"
                style={{ color: logoutColor }}
              >
                Logout
              </Text>
            </Pressable>

          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Profile;
