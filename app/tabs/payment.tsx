import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import Add1Icon from '../../assets/icons/add-1.svg';
import AddPaymentModal from './AddPaymentModal';
import { useTheme } from "../../context/ThemeContext";


const PAYMENT = [
  { id: '1',
    date: '01 October 2026',
    name: 'Rahim Ahmed Raj', 
    cost: 3000 
  },
  { id: '2', 
    date: '02 October 2026', 
    name: 'Adil Hussain', 
    cost: 4000 
  },
  { id: '3', 
    date: '04 November 2026', 
    name: 'Nadim', 
    cost: 2000 
  },
  { id: '4', 
    date: '10 October 2026', 
    name: 'Emon', 
    cost: 1500 
  },
  { id: '5', 
    date: '04 October 2026', 
    name: 'Jadab Lal Sorkar', 
    cost: 2000 
  },
];

const Payment = () => {
  const { payment } = useLocalSearchParams();
  const [addedPayments, setAddedPayments] = useState<any[]>([]);
  const [month, setMonth] = useState(new Date(2026, 9, 1));
  const { isDark } = useTheme();

const changeMonth = (value: number) => {
  setMonth((prev) => {
    const next = new Date(prev);
    next.setDate(1);
    next.setMonth(next.getMonth() + value);
    return next;
  });
};

const formattedMonth = month.toLocaleDateString('en-US', {
  month: 'long',
  year: 'numeric',
}).replace(' ', ', ');

  const memberList = useMemo<any[]>(() => {
    const rawPayment = Array.isArray(payment) ? payment[0] : payment;
    if (!rawPayment) return [...PAYMENT, ...addedPayments];

    try {
      const parsed = JSON.parse(rawPayment as string);
      if (Array.isArray(parsed)) return [...parsed, ...addedPayments];
      if (parsed && typeof parsed === 'object') return [parsed, ...addedPayments];
    } catch {
      // Fall back to the default payment entries for malformed route params.
    }
    return [...PAYMENT, ...addedPayments];
  }, [payment, addedPayments]);

  const [showPayment, setShowPayment] = useState(false);

const handleAddPayment = (
  memberId: string,
  product: string,
  amount: number,
  date: Date
) => {
  const selectedMember = memberList.find(
    (member) => String(member.id) === String(memberId)
  );

  if (!selectedMember) return;

  const newPayment = {
    id: Date.now().toString(),
    date: `${String(date.getDate()).padStart(2, '0')} ${date.toLocaleDateString('en-US', {
      month: 'long',
    })} ${date.getFullYear()}`,
    name: selectedMember.name,
    cost: amount,
    product,
  };

  setAddedPayments((previous) => [...previous, newPayment]);

  setMonth(new Date(date.getFullYear(), date.getMonth(), 1));
  setShowPayment(false);
};

  return (
    <SafeAreaView className={`flex-1 bg-100`} >
      <StatusBar style={isDark ? 'light' : 'dark'}/>
      <ScrollView className={`flex-1 bg-base`} contentContainerStyle={{ paddingBottom: 100 }}>        
        <View className={` bg-base`}>      

        <View className="mb-5">
          <Pressable className={`flex-row items-center border-b-2 px-5 py-10  border-300-tiny bg-100`} onPress={() => router.push('/tabs/Standing')}  >
            <MaterialIcons name="keyboard-arrow-left" size={32} color={isDark ? "#D4D4D8" : "#52525B"} />
            <Text className={`ml-3 flex-1 text-center text-xl font-semibold text-100`}> Payment </Text>
          </Pressable>
        </View>

        {/* Upper Buttons */}
        <View className="mx-5 my-5 flex-row">
          <Pressable className={`mr-1 flex-1 items-center rounded-xl  p-3  bg-200`} onPress={() => router.push('/market')} >
            <Text className={`text-center text-sm text-200`}> Market </Text>
          </Pressable>

          <View className={`mx-1 flex-1 items-center rounded-xl  p-3 bg-black`}>
            <Text className={`text-center text-sm text-inverted`}> Payment </Text>
          </View>

          <Pressable className={`ml-1 flex-1 items-center rounded-xl p-3 bg-200`} onPress={() => router.push('/utilities')}>
            <Text className={`text-center text-sm text-200`}> Utilities </Text>
          </Pressable>
        </View>


        {/* Month  */}
        <View className="mx-5 mb-5">
          <View className={`flex-row items-center justify-between rounded-xl border-2 px-4 py-5 border-100 bg-100`}>
            <Pressable onPress={() => changeMonth(-1)}>
              <MaterialIcons name="keyboard-arrow-left" size={26} color={isDark ? "#D4D4D8" : "#52525B"} />
            </Pressable>

            <Text className={`font-semibold text-200`}> {formattedMonth} </Text>

            <Pressable onPress={() => changeMonth(1)}>
              <MaterialIcons name="keyboard-arrow-right" size={26} color={isDark ? "#D4D4D8" : "#52525B"} />
            </Pressable>
          </View>
        </View>




        {/* Payment List */}
        {memberList.length === 0 ? (
          <View className="mb-10 items-center justify-center px-5 py-10">
            <Text className="text-lg text-300"> No payment found </Text>
          </View>
        ) : (
          memberList.map((item, index) => (
            <View key={item.id ?? index} className={`flex-row items-center justify-between mx-5 my-2 p-5 rounded-xl border-2 border-100 bg-100`} >
              {/* Member and Date */}
              <View className="p-5">
                <Text className={`text-sm font-normal text-200`}> {item.date || 'Unknown'} </Text>
                <Text className={`text-base font-medium text-100-light`} > {item.name || 'Unknown'}</Text>
              </View>

              {/* Payment Amount */}
              <View className="flex-row items-center justify-between p-5">
                <Text className={`text-lg font-semibold text-100`}> ৳{Number(item.cost || 0).toLocaleString('en-BD')} </Text>
              </View>
            </View>
          ))
        )}

        </View>
      </ScrollView>

      {/* Add Payment Button */}
      <Pressable className={`absolute bottom-12 right-8 w-16 h-16 rounded-2xl items-center justify-center bg-black`} onPress={() => setShowPayment(true)}>
        <Add1Icon width={40} height={40} color={isDark ? "#18181B" : "#FFFFFF"} />
      </Pressable>


      <AddPaymentModal isVisible={showPayment} onCancel={() => setShowPayment(false)} onAdd={handleAddPayment} members={memberList.map((member) => ({ id: String(member.id), name: member.name, }))} />
    </SafeAreaView>
  );
};


export default Payment;
