import { Ionicons, SimpleLineIcons } from "@expo/vector-icons"
import { Checkbox } from 'expo-checkbox'
import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import GuestModal from "./GuestModal"
// import GuestModal from "../../../components/GuestModal"
import { router } from 'expo-router'
import { useTheme } from "../../context/ThemeContext"

type MealChoice = {
  breakfast: boolean;
  lunch: boolean;
  dinner: boolean;
};

const Meal = () => {
  const { isDark } = useTheme();
  const [date, setDate] = useState(new Date());
  const [guestMeals, setGuestMeals] = useState<{
    [date: string]: {
      [memberId: number]: number;
    };
  }>({});
  const [mealSelections, setMealSelections] = useState<{
    [date: string]: {
      [memberId: number]: MealChoice;
    };
  }>({});

  const dateKey = date.toISOString().split("T")[0];

  const [showGuest, setShowGuest] = useState(false);

  const changeDate = (day: number) => {
    const newDate = new Date(date);
    newDate.setDate(date.getDate() + day);
    setDate(newDate);
  };

  const formattedDate = date.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const [members] = useState([
    { id: 1, name: "Rahi" },
    { id: 2, name: "Nadim" },
    { id: 3, name: "Jadab" },
    { id: 4, name: "Khan" },
  ]);

  const getChoice = (memberId: number): MealChoice =>
    mealSelections[dateKey]?.[memberId] ?? {
      breakfast: false,
      lunch: false,
      dinner: false,
    };

  const updateMeal = (id: number, meal: keyof MealChoice) => {
    setMealSelections((previous) => {
      const currentChoice = previous[dateKey]?.[id] ?? {
        breakfast: false,
        lunch: false,
        dinner: false,
      };

      return {
        ...previous,
        [dateKey]: {
          ...previous[dateKey],
          [id]: {
            ...currentChoice,
            [meal]: !currentChoice[meal],
          },
        },
      };
    });
  };

  const handleAddGuest = (
    memberId: number | null,
    mealCount: number
  ) => {
    if (memberId === null) return;

    setGuestMeals((prev) => ({
      ...prev,

      [dateKey]: {
        ...prev[dateKey],

        [memberId]:
          (prev[dateKey]?.[memberId] || 0) + mealCount,
      },
    }));

    setShowGuest(false);
  };

  const monthPrefix = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-`;

  const memberMonthlyTotals = members.map((member) => {
    let breakfast = 0;
    let lunch = 0;
    let dinner = 0;
    let guest = 0;

    Object.entries(mealSelections).forEach(([key, choices]) => {
      if (!key.startsWith(monthPrefix)) return;
      const choice = choices[member.id];
      if (!choice) return;
      if (choice.breakfast) breakfast += 1;
      if (choice.lunch) lunch += 1;
      if (choice.dinner) dinner += 1;
    });

    Object.entries(guestMeals).forEach(([key, guests]) => {
      if (key.startsWith(monthPrefix)) guest += guests[member.id] || 0;
    });

    return { ...member, breakfast, lunch, dinner, guest };
  });

  const totalMeals = memberMonthlyTotals.reduce(
    (total, member) =>
      total + member.breakfast + member.lunch + member.dinner + member.guest,
    0
  );

  return (
    <SafeAreaView className={`flex-1 bg-base`}>
           <ScrollView className={`flex-1 bg-base `} contentContainerStyle={{ paddingBottom: 100 }}>        
              <View className={`h-full bg-base`}>
    

      <View className='mb-5'>
        <View className={`flex-row items-center shadow-gray-800 px-5 py-10 border-300-tiny bg-base`} >
          <Text className={`ml-3 text-center font-semibold flex-1 text-xl text-100 `}>Meals </Text>
        </View>
      </View>

      <View >
        {/* Total meal */}
        <View className="px-5 py-2">
          <Pressable
            className={`flex-row items-center rounded-xl border-2  px-4 py-5  border-100 bg-100`}
            onPress={() => router.push({
              pathname: "/meal-record",
              params: { members: JSON.stringify(memberMonthlyTotals) },
            })}
          >
            <Text className={`flex-1 text-base font-normal   text-300 `}> Current Month Total Meals </Text>
            <Text className={`mr-4 text-base font-bold text-100 `}> {totalMeals} </Text>
            <SimpleLineIcons name="arrow-right" size={18} color={isDark ? "white" : "#3F3F46"} />
          </Pressable>
        </View>

        {/* Date and add-guest */}
        <View className="px-5 py-2  items-center flex-row">
          <View className={`flex-row items-center rounded-xl border-2  px-2 py-5 border-100 bg-100`}>
            <Pressable onPress={() => changeDate(-1)}>
              <SimpleLineIcons name="arrow-left" size={18} color={isDark ? "white" : "#3F3F46"} />
            </Pressable>

            <Text className={`mx-2  font-semibold  text-200 `} > {formattedDate} </Text>

            <Pressable onPress={() => changeDate(1)}>
              <SimpleLineIcons name="arrow-right" size={18} color={isDark ? "white" : "#3F3F46"} />
            </Pressable>
          </View>

          <Pressable className={`flex-row items-center rounded-xl border-2  px-2 py-5 ml-2 border-100 bg-100`} onPress={() => setShowGuest(true)}>
            <Ionicons name="add" size={24} color={isDark ? "white" : "#3F3F46"} />
            <Text className={`pl-2 text-lg font-semibold text-100 `} >Guest</Text>
          </Pressable>
        </View>

        {/* Meal checkbox */}
        <View className="px-5 py-2">
          <View className={`rounded-xl border-2  border-100 bg-100`}>
            <View className={`flex-row items-center  border-b-2  py-4  border-100 `}>
              <Text className={`flex-1 pl-4 font-semibold text-xl text-100-light `} >
                Member
              </Text>

              <Text className={`w-16 text-xl text-center font-semibold text-100-light `} >B</Text>
              <Text className={`w-16 text-xl text-center font-semibold text-100-light `}>L</Text>
              <Text className={`w-16 text-xl text-center font-semibold text-100-light `}>D</Text>
              <Text className={`w-20 text-xl text-center font-semibold text-100-light `}>Total</Text>
            </View>



            {/* Member */}
            <View className="flex-col mx-2 items-center py-4 " >
              {members.map((member) => (
                (() => {
                  const choice = getChoice(member.id);
                  const guestCount = guestMeals[dateKey]?.[member.id] || 0;
                  const memberTotal =
                    Number(choice.breakfast) +
                    Number(choice.lunch) +
                    Number(choice.dinner) +
                    guestCount;

                  return (
                <View key={member.id} className={`flex-row items-center border-b-2  py-4 border-100 `} style={{ minHeight: 70 }}>
                  <Text className={`flex-1 pl-4 text-200 `} > {member.name}</Text>
                  <View className="w-16 items-center">
                    <Checkbox value={choice.breakfast} onValueChange={() => updateMeal(member.id, "breakfast")} color={isDark ? "#FFFFFF" : "#000000"} style={{ borderRadius: 50, width: 18, height: 18, }}/>
                  </View>

                  <View className="w-16 items-center">
                    <Checkbox value={choice.lunch} onValueChange={() => updateMeal(member.id, "lunch")} color="black" style={{ borderRadius: 50, width: 18, height: 18,}} />
                  </View>

                  <View className="w-16 items-center">
                    <Checkbox value={choice.dinner} onValueChange={() => updateMeal(member.id, "dinner")} color="black" style={{ borderRadius: 50, width: 18, height: 18,}} />
                  </View>


                  <View className="w-20 items-center">
                    <Text className={`text-center font-semibold text-100-light `} > {memberTotal}</Text>

                    {/* Guest Number */}
                    {guestCount > 0 && (
                      <View className="mt-1 ">
                        <Text className={`text-xs  font-medium p-1 rounded-xl text-100 bg-200 `}> Guest +{guestCount} </Text>
                      </View>
                    )}
                  </View> 
                </View>
                  );
                })()
              ))}

            </View>

            <View className="flex-row items-center justify-between py-4 px-4">
              <Text className={`font-semibold text-100-light `}  > Total Meal</Text>
              <Text className={`font-semibold text-100-light `}  > {totalMeals} </Text>
            </View>

          </View>
        </View>

      </View>

      <GuestModal isVisible={showGuest} onCancel={() => setShowGuest(false)} onAdd={handleAddGuest} members={members.map((m) => ({ id: m.id, name: m.name, }))} />

      </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default Meal 