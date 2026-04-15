import { authClient } from "@/lib/auth-client";
import { CartCountProvider } from "@/lib/cart-context";
import { Stack, router, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import "../global.css";

export default function RootLayout() {
  const { data: session, isPending } = authClient.useSession();
  const segments = useSegments();
  const inAuthGroup = (segments[0] as string) === "(auth)";

  useEffect(() => {
    if (isPending) return;
    if (session && inAuthGroup) {
      router.replace("/");
    }
  }, [session?.user?.id, isPending, inAuthGroup]);

  // Always render the Stack so the navigator is never unmounted between
  // session states. The loading overlay sits on top without tearing down
  // navigation state and causing the remount loop.
  return (
    <CartCountProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen
          name="product/[id]"
          options={{ headerShown: true, title: "", headerBackTitle: "Back" }}
        />
        <Stack.Screen
          name="category/[slug]"
          options={{ headerShown: true, headerBackTitle: "Back" }}
        />
        <Stack.Screen name="checkout" />
        <Stack.Screen
          name="(admin)"
          options={{ headerShown: true, title: "Admin" }}
        />
      </Stack>
      {isPending && (
        <View
          style={StyleSheet.absoluteFill}
          className="items-center justify-center bg-white dark:bg-zinc-950"
        >
          <ActivityIndicator size="large" color="#7c3aed" />
        </View>
      )}
    </CartCountProvider>
  );
}
