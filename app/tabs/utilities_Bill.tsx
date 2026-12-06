import { MaterialIcons, SimpleLineIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';

const UTILITIES = [
  { id: '1', name: 'Rahim Ahmed Raj', type: 'Electricity', cost: 1800, date: 'October 01, 2026' },
  { id: '2', name: 'Adil Hussain', type: 'Water', cost: 900, date: 'October 02, 2026' },
  { id: '3', name: 'Jadab Lal Sorkar', type: 'Internet', cost: 1200, date: 'October 04, 2026' },
];

const UtilitiesBill = () => {
  const [month, setMonth] = useState(new Date(2026, 9, 1));
  const { isDark } = useTheme();

  const changeMonth = (value: number) => {
    setMonth((previous) => {
      const next = new Date(previous);
      next.setMonth(next.getMonth() + value);
      return next;
    });
  };

  const formattedMonth = month.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const total = UTILITIES.reduce((sum, item) => sum + item.cost, 0);

  return (
    <SafeAreaView className="flex-1 bg-base">
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }} >
            <View className="mb-5">
              <Pressable className="flex-row items-center border-b-2 border-300-tiny bg-100 px-5 py-10" onPress={() => router.push('/tabs/Standing')} >
                <MaterialIcons name="keyboard-arrow-left" size={32} color="#3F3F46"/>
    
                <Text className="ml-3 flex-1 text-center text-xl font-semibold text-100"> Utilities Bill </Text>
                <View className="w-8" />
              </Pressable>
            </View>

            <View className="mx-5 my-2 flex-row">
              <Pressable className="mr-1 flex-1 items-center rounded-xl p-3 bg-200" onPress={() => router.push('/market')}>
                <Text className="text-sm text-200">Market</Text>
              </Pressable>
              <Pressable className="mx-1 flex-1 items-center rounded-xl p-3 bg-200" onPress={() => router.push('/payment')}>
                <Text className="text-sm text-200">Payment</Text>
              </Pressable>
              <View className="ml-1 flex-1 items-center rounded-xl p-3 bg-black">
                <Text className="text-sm text-inverted">Utilities</Text>
              </View>
            </View>

            <View className="mx-5 my-4 flex-row items-center justify-between rounded-xl border-2 border-100 bg-100 px-4 py-5">
              <Pressable onPress={() => changeMonth(-1)} hitSlop={8}>
                <SimpleLineIcons name="arrow-left" size={18} color={isDark ? '#D4D4D8' : '#52525B'} />
              </Pressable>
              <Text className="font-semibold text-200">{formattedMonth}</Text>
              <Pressable onPress={() => changeMonth(1)} hitSlop={8}>
                <SimpleLineIcons name="arrow-right" size={18} color={isDark ? '#D4D4D8' : '#52525B'} />
              </Pressable>
            </View>

            <View className="mx-5 mb-4 flex-row items-center justify-between rounded-xl bg-black px-5 py-5">
              <Text className="text-base font-semibold text-inverted">Monthly total</Text>
              <Text className="text-lg font-bold text-inverted">৳{total.toLocaleString('en-BD')}</Text>
            </View>

            {UTILITIES.map((item) => (
              <View key={item.id} className="mx-5 my-2 rounded-xl border-2 border-100 bg-100 p-5">
                <View className="mb-3 flex-row items-center justify-between">
                  <Text className="text-base font-semibold text-100">{item.name}</Text>
                  <Text className="text-sm text-300">{item.date}</Text>
                </View>
                <View className="flex-row items-center justify-between border-t border-100 pt-3">
                  <Text className="text-base text-300">{item.type}</Text>
                  <Text className="text-lg font-semibold text-100">৳{item.cost.toLocaleString('en-BD')}</Text>
                </View>
              </View>
            ))}

        </ScrollView>
    </SafeAreaView>
  )
}

export default UtilitiesBill
