import { Stack, useRouter, useSegments, type Href } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import "../global.css";
import { authClient } from "@/lib/auth-client";

export default function RootLayout() {
  const { data: session, isPending } = authClient.useSession();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Wait until the session check resolves before redirecting.
    // expoClient loads the cached session from SecureStore synchronously,
    // so isPending is typically true only for one render on cold start.
    if (isPending) return;

    // Cast needed until expo-router regenerates typed-routes on first `expo start`
    const inAuthGroup = (segments[0] as string) === "(auth)";

    if (!session && !inAuthGroup) {
      // No session → send to sign-in
      router.replace("/(auth)/sign-in" as Href);
    } else if (session && inAuthGroup) {
      // Already signed in → leave auth screens
      router.replace("/");
    }
  }, [session, isPending, segments]);

  // Show a full-screen spinner while the cached session hydrates.
  if (isPending) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-zinc-950">
        <ActivityIndicator size="large" color="#7c3aed" />
      </View>
    );
  }

  return (
    <Stack>
      {/* Auth screens (sign-in, sign-up) — no header chrome */}
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      {/* Protected home screen */}
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}
