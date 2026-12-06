import { View, Text, Pressable, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useState } from 'react'
import { MaterialIcons, SimpleLineIcons } 
from "@expo/vector-icons";
import { router, useLocalSearchParams } from 'expo-router'
import BreakfastIcon from "../../assets/icons/Breakfast.svg";
import LunchIcon from "../../assets/icons/Lunch.svg";
import DinnerIcon from "../../assets/icons/Dinner.svg";
import ExportIcon from "../../assets/icons/export.svg";
import ExportModal from "./export";
import { useTheme } from "../../context/ThemeContext";


const MealRecord = () => {
  const [month, setMonth] = useState(new Date());
  const { members } = useLocalSearchParams();
  let memberList: any[] = [];
  try {
    const parsed = JSON.parse(Array.isArray(members) ? members[0] : (members as string) || "[]");
    memberList = Array.isArray(parsed) ? parsed : parsed ? [parsed] : [];
  } catch {
    memberList = [];
  }
  const [showExport, setShowExport] = useState(false);
  const { isDark } = useTheme();

  const changeMonth = (value: number) => {
    const newMonth = new Date(month);
    newMonth.setMonth(newMonth.getMonth() + value);
    setMonth(newMonth);
  };

  const formattedMonth = month.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <SafeAreaView className={`flex-1 bg-100`}>
      <ScrollView className={`flex-1 bg-base`} contentContainerStyle={{ paddingBottom: 100 }}>        
        <View className={`h-full bg-base`}>

      <View className="mb-5">
        <Pressable className={`flex-row items-center  px-5 py-10 border-300-tiny bg-100`} onPress={() => router.push("/tabs/Meal")} >
          <MaterialIcons name="keyboard-arrow-left" size={32} color={isDark ? "#D4D4D8" : "#52525B"} />
          <Text className={`ml-3 text-center font-semibold flex-1 text-xl text-100`}> Meals Record </Text>
        </Pressable>
      </View>

      {/* Month */}
      <View className="px-5 py-2">
        <View className={`flex-row items-center justify-between rounded-xl border-2 px-4 py-5  border-100 bg-100`}>
          <Pressable onPress={() => changeMonth(-1)}>
            <SimpleLineIcons name="arrow-left" size={18} color={isDark ? "#D4D4D8" : "#52525B"} />
          </Pressable>

          <Text className={` font-semibold  text-200`}> {formattedMonth} </Text>

          <Pressable onPress={() => changeMonth(1)}>
            <SimpleLineIcons name="arrow-right" size={18} color={isDark ? "#D4D4D8" : "#52525B"}/>
          </Pressable>

        </View>
      </View>

      {/* Members */}
      {memberList.map((member: any) => {

        const total = Number(member.breakfast) + Number(member.lunch) + Number(member.dinner) + Number(member.guest || 0);

        return (
          <View key={member.id} className={`rounded-lg border-2  mx-5 my-2 border-100 bg-100`} >
            <View className="py-5 flex-row items-center justify-between px-4 ">
              <Text className={`font-semibold text-2xl text-100`} > {member.name} </Text>

              <View>
                <Text className={`font-semibold text-xl text-100`} > {total} </Text>
                <Text className={`font-semibold text-200`} >Meal</Text>
              </View>
            </View>

            <View className={`h-[1px]  mx-5 bg-[color:var(--border-300-tiny)]`} />

            <View className="p-5 flex-row items-center justify-between">

              <View className="flex-row">
                <BreakfastIcon width={18} height={18} color={isDark ? "#D4D4D8" : "#52525B"}/>
                <Text className={` pl-2  text-200`}> Breakfast: {Number(member.breakfast)} </Text>
              </View>

              <View className="flex-row">
                <LunchIcon width={18} height={18} color={isDark ? "#D4D4D8" : "#52525B"}/>
                <Text className={` pl-2  text-200`}> Lunch: {Number(member.lunch)} </Text>
              </View>

              <View className="flex-row">
                <DinnerIcon width={18} height={18} color={isDark ? "#D4D4D8" : "#52525B"}/>
                <Text className={` pl-2  text-200`}>Dinner: {Number(member.dinner)} </Text>
              </View>

            </View>

          </View>
        );
      })}


        <Pressable className={`flex-row items-center justify-center m-5 rounded-xl border  px-5 py-5 ${ isDark ? "border-[#71717A]" : "border-[#A1A1AA]" } `} onPress={() => setShowExport(true)} >
          <ExportIcon width={18} height={18} color={isDark ? "#FFFFFF" : "#18181B"}/>
          <Text className={`ml-2 text-xl    text-100`}> Export </Text>
        </Pressable>

    <ExportModal isVisible={showExport} onCancel={() => setShowExport(false)} onExport={(format) => { console.log("Selected:", format); setShowExport(false); }} />

      </View>
    </ScrollView>
  </SafeAreaView>
);
};

export default MealRecord;