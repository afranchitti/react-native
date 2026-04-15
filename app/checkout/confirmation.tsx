import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import type { Href } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api } from "@/lib/api-client";
import type { Order } from "@/lib/types";

const STATUS_LABEL: Record<string, string> = {
  pending: "Order Received",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
};

export default function ConfirmationScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return;
    api
      .get<Order>(`/api/orders/${orderId}`)
      .then(setOrder)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white dark:bg-zinc-950 items-center justify-center">
        <ActivityIndicator color="#7c3aed" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <ScrollView contentContainerStyle={{ padding: 24, alignItems: "center" }}>
        {/* Success icon */}
        <View className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900 items-center justify-center mb-4 mt-4">
          <Ionicons name="checkmark-circle" size={48} color="#16a34a" />
        </View>

        <Text className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">
          Order Confirmed!
        </Text>
        <Text className="text-sm text-zinc-500 dark:text-zinc-400 text-center mb-6">
          Thank you for your purchase. We'll send you a shipping update soon.
        </Text>

        {order && (
          <>
            {/* Order ID */}
            <View className="w-full bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-100 dark:border-zinc-800 mb-4">
              <Text className="text-xs text-zinc-400 mb-1 uppercase tracking-wider">Order ID</Text>
              <Text className="text-sm font-mono font-semibold text-zinc-900 dark:text-white">
                #{order._id.slice(-12).toUpperCase()}
              </Text>
              <View className="mt-2 bg-yellow-100 dark:bg-yellow-900 rounded-full px-3 py-1 self-start">
                <Text className="text-xs font-semibold text-yellow-700 dark:text-yellow-300 capitalize">
                  {STATUS_LABEL[order.status] ?? order.status}
                </Text>
              </View>
            </View>

            {/* Items */}
            <View className="w-full bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-100 dark:border-zinc-800 mb-4">
              <Text className="text-sm font-bold text-zinc-900 dark:text-white mb-3">
                Items Ordered
              </Text>
              {order.items.map((item, i) => (
                <View
                  key={i}
                  className="flex-row justify-between py-1.5 border-b border-zinc-50 dark:border-zinc-800"
                >
                  <Text className="text-sm text-zinc-600 dark:text-zinc-400 flex-1 mr-2" numberOfLines={1}>
                    {item.name} × {item.quantity}
                  </Text>
                  <Text className="text-sm font-medium text-zinc-900 dark:text-white">
                    ${(item.price * item.quantity).toFixed(2)}
                  </Text>
                </View>
              ))}
              <View className="h-px bg-zinc-100 dark:bg-zinc-800 my-2" />
              <View className="flex-row justify-between">
                <Text className="text-base font-bold text-zinc-900 dark:text-white">Total</Text>
                <Text className="text-base font-bold text-violet-600">${order.total.toFixed(2)}</Text>
              </View>
            </View>

            {/* Shipping address */}
            <View className="w-full bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-100 dark:border-zinc-800 mb-6">
              <Text className="text-sm font-bold text-zinc-900 dark:text-white mb-2">
                Shipping To
              </Text>
              <Text className="text-sm text-zinc-600 dark:text-zinc-400">
                {order.shippingAddress.name}
              </Text>
              <Text className="text-sm text-zinc-600 dark:text-zinc-400">
                {order.shippingAddress.line1}
                {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ""}
              </Text>
              <Text className="text-sm text-zinc-600 dark:text-zinc-400">
                {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                {order.shippingAddress.zip}
              </Text>
            </View>
          </>
        )}

        <Pressable
          className="w-full bg-violet-600 active:bg-violet-700 rounded-xl py-4 items-center"
          onPress={() => router.replace("/")}
        >
          <Text className="text-white font-bold text-base">Continue Shopping</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
