import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { router } from "expo-router";
import type { Href } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api-client";
import { useSetCartCount } from "@/lib/cart-context";
import type { CartItem } from "@/lib/types";

export default function CartScreen() {
  const { data: session, isPending } = authClient.useSession();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const setCartCount = useSetCartCount();

  function refresh() {
    setLoading(true);
    api
      .get<CartItem[]>("/api/cart")
      .then((data) => {
        setItems(data);
        setCartCount(data.reduce((sum, i) => sum + i.quantity, 0));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useEffect(() => { refresh(); }, []);

  async function updateQty(itemId: string, qty: number) {
    if (qty < 1) return removeItem(itemId);
    await api.put(`/api/cart/${itemId}`, { quantity: qty }).catch(() => {});
    refresh();
  }

  async function removeItem(itemId: string) {
    await api.delete(`/api/cart/${itemId}`).catch(() => {});
    refresh();
  }

  const subtotal = items.reduce(
    (sum, i) => sum + (i.product?.price ?? 0) * i.quantity,
    0
  );
  const shipping = subtotal >= 99 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  if (isPending || (loading && session)) {
    return (
      <SafeAreaView className="flex-1 bg-white dark:bg-zinc-950 items-center justify-center">
        <ActivityIndicator color="#7c3aed" />
      </SafeAreaView>
    );
  }

  if (!session) {
    return (
      <SafeAreaView className="flex-1 bg-zinc-50 dark:bg-zinc-950" edges={["top"]}>
        <Text className="text-2xl font-bold text-zinc-900 dark:text-white px-4 pt-4 pb-3">
          Cart
        </Text>
        <View className="flex-1 items-center justify-center gap-4 px-8">
          <Ionicons name="cart-outline" size={64} color="#d4d4d8" />
          <Text className="text-xl font-bold text-zinc-900 dark:text-white text-center">
            Sign in to view your cart
          </Text>
          <Text className="text-sm text-zinc-400 text-center">
            Your cart is saved to your account so you never lose your items.
          </Text>
          <Pressable
            className="bg-violet-600 rounded-xl px-8 py-3 mt-2 active:bg-violet-700 w-full items-center"
            onPress={() => router.push("/(auth)/sign-in" as Href)}
          >
            <Text className="text-white font-bold text-base">Sign In</Text>
          </Pressable>
          <Pressable
            className="border border-violet-600 rounded-xl px-8 py-3 w-full items-center active:opacity-70"
            onPress={() => router.push("/(auth)/sign-up" as Href)}
          >
            <Text className="text-violet-600 font-bold text-base">Create Account</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-zinc-50 dark:bg-zinc-950" edges={["top"]}>
      <Text className="text-2xl font-bold text-zinc-900 dark:text-white px-4 pt-4 pb-3">
        Cart
      </Text>

      {items.length === 0 ? (
        <View className="flex-1 items-center justify-center gap-3">
          <Ionicons name="cart-outline" size={64} color="#d4d4d8" />
          <Text className="text-zinc-400 text-base">Your cart is empty</Text>
          <Pressable
            className="bg-violet-600 rounded-xl px-6 py-3 mt-2 active:bg-violet-700"
            onPress={() => router.push("/(tabs)/index" as Href)}
          >
            <Text className="text-white font-semibold">Start Shopping</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(i) => i._id}
            contentContainerStyle={{ padding: 16, gap: 12 }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <View className="bg-white dark:bg-zinc-900 rounded-2xl p-3 flex-row gap-3 border border-zinc-100 dark:border-zinc-800">
                <Pressable onPress={() => router.push(`/product/${item.productId}` as Href)}>
                  <Image
                    source={{ uri: item.product?.images[0] }}
                    style={{ width: 80, height: 80, borderRadius: 12 }}
                    contentFit="cover"
                  />
                </Pressable>
                <View className="flex-1">
                  <Text
                    className="text-sm font-semibold text-zinc-900 dark:text-white leading-tight"
                    numberOfLines={2}
                  >
                    {item.product?.name}
                  </Text>
                  <Text className="text-xs text-zinc-400 mt-0.5">
                    {item.product?.brand}
                  </Text>
                  <Text className="text-base font-bold text-violet-600 mt-1">
                    ${((item.product?.price ?? 0) * item.quantity).toFixed(2)}
                  </Text>

                  {/* Qty controls */}
                  <View className="flex-row items-center gap-2 mt-2">
                    <Pressable
                      className="w-7 h-7 rounded-full bg-zinc-100 dark:bg-zinc-800 items-center justify-center active:opacity-70"
                      onPress={() => updateQty(item._id, item.quantity - 1)}
                    >
                      <Ionicons name="remove" size={14} color="#71717a" />
                    </Pressable>
                    <Text className="text-sm font-semibold text-zinc-900 dark:text-white w-5 text-center">
                      {item.quantity}
                    </Text>
                    <Pressable
                      className="w-7 h-7 rounded-full bg-zinc-100 dark:bg-zinc-800 items-center justify-center active:opacity-70"
                      onPress={() => updateQty(item._id, item.quantity + 1)}
                    >
                      <Ionicons name="add" size={14} color="#71717a" />
                    </Pressable>

                    <Pressable
                      className="ml-auto p-1.5 active:opacity-60"
                      onPress={() => removeItem(item._id)}
                    >
                      <Ionicons name="trash-outline" size={16} color="#ef4444" />
                    </Pressable>
                  </View>
                </View>
              </View>
            )}
            ListFooterComponent={
              <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 mt-2 border border-zinc-100 dark:border-zinc-800">
                <View className="gap-2">
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-zinc-500 dark:text-zinc-400">Subtotal</Text>
                    <Text className="text-sm text-zinc-900 dark:text-white font-medium">
                      ${subtotal.toFixed(2)}
                    </Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-zinc-500 dark:text-zinc-400">
                      Shipping {subtotal >= 99 && (
                        <Text className="text-green-600 text-xs">(Free!)</Text>
                      )}
                    </Text>
                    <Text className="text-sm text-zinc-900 dark:text-white font-medium">
                      {shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`}
                    </Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-zinc-500 dark:text-zinc-400">Tax (8%)</Text>
                    <Text className="text-sm text-zinc-900 dark:text-white font-medium">
                      ${tax.toFixed(2)}
                    </Text>
                  </View>
                  <View className="h-px bg-zinc-100 dark:bg-zinc-800 my-1" />
                  <View className="flex-row justify-between">
                    <Text className="text-base font-bold text-zinc-900 dark:text-white">Total</Text>
                    <Text className="text-base font-bold text-violet-600">
                      ${total.toFixed(2)}
                    </Text>
                  </View>
                </View>
              </View>
            }
          />

          {/* Checkout button */}
          <View className="px-4 pb-4 pt-2 bg-white dark:bg-zinc-950 border-t border-zinc-100 dark:border-zinc-800">
            {subtotal < 99 && (
              <Text className="text-xs text-zinc-400 text-center mb-2">
                Add ${(99 - subtotal).toFixed(2)} more for free shipping
              </Text>
            )}
            <Pressable
              className="bg-violet-600 active:bg-violet-700 rounded-xl py-4 items-center"
              onPress={() => router.push("/checkout/index" as Href)}
            >
              <Text className="text-white font-bold text-base">
                Checkout — ${total.toFixed(2)}
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
