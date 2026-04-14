import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { router, type Href } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api-client";
import type { Order } from "@/lib/types";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  processing: "bg-blue-100 text-blue-700",
  shipped: "bg-violet-100 text-violet-700",
  delivered: "bg-green-100 text-green-700",
};

function Avatar({ name, image }: { name?: string | null; image?: string | null }) {
  const initials = name
    ? name.trim().split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()
    : "?";
  if (image) {
    return (
      <Image
        source={{ uri: image }}
        className="w-20 h-20 rounded-full"
        contentFit="cover"
      />
    );
  }
  return (
    <View className="w-20 h-20 rounded-full bg-violet-100 dark:bg-violet-900 items-center justify-center">
      <Text className="text-2xl font-semibold text-violet-600 dark:text-violet-300">
        {initials}
      </Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { data: session, isPending } = authClient.useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(session?.user.name ?? "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!session) return;
    api.get<Order[]>("/api/orders").then((o) => setOrders(o.slice(0, 3))).catch(() => {});
    api.get<{ isAdmin: boolean }>("/api/user/is-admin").then((r) => setIsAdmin(r.isAdmin)).catch(() => {});
  }, [session?.user?.id]);

  useEffect(() => {
    if (session?.user.name) setName(session.user.name);
  }, [session?.user.name]);

  async function saveName() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await api.put("/api/user/profile", { name: name.trim() });
      setEditing(false);
    } catch {
      Alert.alert("Error", "Failed to update name. Please try again.");
    }
    setSaving(false);
  }

  async function handleSignOut() {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => router.replace("/(auth)/sign-in" as Href),
      },
    });
  }

  if (isPending) {
    return (
      <SafeAreaView className="flex-1 bg-white dark:bg-zinc-950 items-center justify-center">
        <ActivityIndicator color="#7c3aed" />
      </SafeAreaView>
    );
  }

  if (!session) {
    return (
      <SafeAreaView className="flex-1 bg-zinc-50 dark:bg-zinc-950" edges={["top"]}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <View className="bg-white dark:bg-zinc-900 px-4 pt-6 pb-5 items-center border-b border-zinc-100 dark:border-zinc-800">
            <View className="w-20 h-20 rounded-full bg-zinc-100 dark:bg-zinc-800 items-center justify-center">
              <Ionicons name="person-outline" size={36} color="#a1a1aa" />
            </View>
            <Text className="text-lg font-bold text-zinc-900 dark:text-white mt-3">
              Welcome to TechShop
            </Text>
            <Text className="text-sm text-zinc-400 text-center mt-1">
              Sign in to access your orders, wishlist, and more.
            </Text>
          </View>
          <View className="px-4 mt-5 gap-3">
            <Pressable
              className="bg-violet-600 rounded-xl py-4 items-center active:bg-violet-700"
              onPress={() => router.push("/(auth)/sign-in" as Href)}
            >
              <Text className="text-white font-bold text-base">Sign In</Text>
            </Pressable>
            <Pressable
              className="border border-violet-600 rounded-xl py-4 items-center active:opacity-70"
              onPress={() => router.push("/(auth)/sign-up" as Href)}
            >
              <Text className="text-violet-600 font-bold text-base">Create Account</Text>
            </Pressable>
          </View>
          {/* Admin link visible to all — access is enforced server-side */}
          <View className="mx-4 mt-6 bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-100 dark:border-zinc-800">
            <Pressable
              className="flex-row items-center gap-3 px-4 py-4 active:bg-zinc-50 dark:active:bg-zinc-800"
              onPress={() => router.push("/(admin)" as Href)}
            >
              <View className="w-8 h-8 rounded-full bg-violet-100 dark:bg-violet-900 items-center justify-center">
                <Ionicons name="shield-checkmark-outline" size={16} color="#7c3aed" />
              </View>
              <Text className="flex-1 text-sm font-semibold text-violet-600 dark:text-violet-400">
                Admin Area
              </Text>
              <Ionicons name="chevron-forward" size={16} color="#a1a1aa" />
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-zinc-50 dark:bg-zinc-950" edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Profile header */}
        <View className="bg-white dark:bg-zinc-900 px-4 pt-6 pb-5 items-center border-b border-zinc-100 dark:border-zinc-800">
          <Avatar name={session?.user.name} image={session?.user.image} />
          <View className="mt-3 items-center">
            {editing ? (
              <View className="flex-row items-center gap-2 mt-1">
                <TextInput
                  className="text-lg font-semibold text-zinc-900 dark:text-white border-b border-violet-400 px-1 min-w-40 text-center"
                  value={name}
                  onChangeText={setName}
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={saveName}
                />
                {saving ? (
                  <ActivityIndicator size="small" color="#7c3aed" />
                ) : (
                  <Pressable onPress={saveName}>
                    <Ionicons name="checkmark-circle" size={24} color="#7c3aed" />
                  </Pressable>
                )}
                <Pressable onPress={() => { setEditing(false); setName(session?.user.name ?? ""); }}>
                  <Ionicons name="close-circle-outline" size={24} color="#a1a1aa" />
                </Pressable>
              </View>
            ) : (
              <Pressable
                className="flex-row items-center gap-1.5 active:opacity-70"
                onPress={() => setEditing(true)}
              >
                <Text className="text-lg font-semibold text-zinc-900 dark:text-white">
                  {session?.user.name ?? "User"}
                </Text>
                <Ionicons name="pencil-outline" size={14} color="#a1a1aa" />
              </Pressable>
            )}
            <Text className="text-sm text-zinc-400 mt-0.5">{session?.user.email}</Text>
          </View>
        </View>

        {/* Recent orders */}
        <View className="px-4 mt-5">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-base font-bold text-zinc-900 dark:text-white">
              Recent Orders
            </Text>
            {orders.length > 0 && (
              <Pressable onPress={() => router.push("/orders" as Href)}>
                <Text className="text-sm text-violet-600 font-semibold">See all</Text>
              </Pressable>
            )}
          </View>
          {orders.length === 0 ? (
            <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 items-center border border-zinc-100 dark:border-zinc-800">
              <Text className="text-zinc-400 text-sm">No orders yet</Text>
            </View>
          ) : (
            <View className="gap-2">
              {orders.map((order) => (
                <View
                  key={order._id}
                  className="bg-white dark:bg-zinc-900 rounded-2xl px-4 py-3 border border-zinc-100 dark:border-zinc-800"
                >
                  <View className="flex-row items-center justify-between mb-1">
                    <Text className="text-xs text-zinc-400 font-mono">
                      #{order._id.slice(-8).toUpperCase()}
                    </Text>
                    <View className={`rounded-full px-2 py-0.5 ${STATUS_COLORS[order.status] ?? "bg-zinc-100 text-zinc-600"}`}>
                      <Text className={`text-xs font-semibold capitalize ${STATUS_COLORS[order.status]?.split(" ")[1] ?? ""}`}>
                        {order.status}
                      </Text>
                    </View>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-zinc-600 dark:text-zinc-400">
                      {order.items.length} {order.items.length === 1 ? "item" : "items"} ·{" "}
                      {new Date(order.createdAt).toLocaleDateString()}
                    </Text>
                    <Text className="text-sm font-bold text-zinc-900 dark:text-white">
                      ${order.total.toFixed(2)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Menu items */}
        <View className="mx-4 mt-5 bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-100 dark:border-zinc-800">
          <Pressable
            className="flex-row items-center gap-3 px-4 py-4 border-b border-zinc-100 dark:border-zinc-800 active:bg-zinc-50 dark:active:bg-zinc-800"
            onPress={() => router.push("/(admin)" as Href)}
          >
            <View className="w-8 h-8 rounded-full bg-violet-100 dark:bg-violet-900 items-center justify-center">
              <Ionicons name="shield-checkmark-outline" size={16} color="#7c3aed" />
            </View>
            <Text className="flex-1 text-sm font-semibold text-violet-600 dark:text-violet-400">
              Admin Area
            </Text>
            {isAdmin && (
              <View className="bg-violet-100 dark:bg-violet-900 rounded-full px-2 py-0.5 mr-1">
                <Text className="text-xs font-semibold text-violet-600 dark:text-violet-300">Admin</Text>
              </View>
            )}
            <Ionicons name="chevron-forward" size={16} color="#a1a1aa" />
          </Pressable>
          <Pressable
            className="flex-row items-center gap-3 px-4 py-4 border-b border-zinc-100 dark:border-zinc-800 active:bg-zinc-50 dark:active:bg-zinc-800"
            onPress={() => router.push("/(tabs)/wishlist" as Href)}
          >
            <View className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900 items-center justify-center">
              <Ionicons name="heart-outline" size={16} color="#ef4444" />
            </View>
            <Text className="flex-1 text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Wishlist
            </Text>
            <Ionicons name="chevron-forward" size={16} color="#a1a1aa" />
          </Pressable>
          <Pressable
            className="flex-row items-center gap-3 px-4 py-4 active:bg-zinc-50 dark:active:bg-zinc-800"
            onPress={handleSignOut}
          >
            <View className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900 items-center justify-center">
              <Ionicons name="log-out-outline" size={16} color="#ef4444" />
            </View>
            <Text className="flex-1 text-sm font-medium text-red-600 dark:text-red-400">
              Sign Out
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
