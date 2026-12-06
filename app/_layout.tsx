import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ThemeProvider } from "../context/ThemeContext";
import "./global.css";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <StatusBar style="auto" />

      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="signup" />
        <Stack.Screen name="tabs" />
        <Stack.Screen name="meal-record" />
        <Stack.Screen name="market" />
        <Stack.Screen name="payment" />
        <Stack.Screen name="utilities" />
      </Stack>
    </ThemeProvider>
  );
}