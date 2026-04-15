import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Stack, router } from "expo-router";
import { api } from "@/lib/api-client";

export default function AdminLayout() {
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api
      .get<{ isAdmin: boolean }>("/api/user/is-admin")
      .then(({ isAdmin }) => {
        if (!isAdmin) {
          router.replace("/");
        }
      })
      .catch(() => router.replace("/"))
      .finally(() => setChecking(false));
  }, []);

  // Always render the Stack so it is never unmounted during the admin check.
  // The loading overlay sits on top; once the check resolves it disappears.
  return (
    <>
      <Stack>
        <Stack.Screen name="index" options={{ title: "Admin — Products" }} />
        <Stack.Screen name="product/new" options={{ title: "Add Product" }} />
        <Stack.Screen name="product/[id]" options={{ title: "Edit Product" }} />
      </Stack>
      {checking && (
        <View style={StyleSheet.absoluteFill} className="bg-white dark:bg-zinc-950 items-center justify-center">
          <ActivityIndicator color="#7c3aed" />
        </View>
      )}
    </>
  );
}
