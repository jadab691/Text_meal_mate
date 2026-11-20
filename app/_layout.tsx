import { Stack } from "expo-router";
import "./global.css";

export default function RootLayout() {
  return (
   <Stack>
         <Stack.Screen name="index" options={{ headerShown: false, }}/>
         <Stack.Screen name="signup" options={{ headerShown: false, }} />
         <Stack.Screen name="tabs" options={{ headerShown: false, }} />

       </Stack>
);
}


// import { ThemeProvider } from "../../context/ThemeContext";

// export default function RootLayout() {
//   return (
//     <ThemeProvider>
//       <Stack>
//         <Stack.Screen name="index" options={{ headerShown: false, }}/>
//         <Stack.Screen name="signup" options={{ headerShown: false, }} />
//         <Stack.Screen name="tabs" options={{ headerShown: false, }} />

//       </Stack>
//     </ThemeProvider>
//   );
// }