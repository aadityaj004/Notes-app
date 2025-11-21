import { Stack } from "expo-router";
import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { useColorScheme } from "react-native";

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen
          name="index"
          options={{ title: "Home", headerShown: false }}
        />
        <Stack.Screen
          name="login"
          options={{ title: "Login" }}
        />
        <Stack.Screen
          name="signup"
          options={{ title: "Signup" }}
        />
        <Stack.Screen
          name="notes"
          options={{ title: "Your Notes" }}
        />
        <Stack.Screen
          name="note/[id]"
          options={{ title: "Note" }}
        />
      </Stack>
    </ThemeProvider>
  );
}

