import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import type { Href } from "expo-router";
import { Image } from "expo-image";
import { StarRating } from "@/components/StarRating";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api-client";
import { useSetCartCount } from "@/lib/cart-context";
import type { WishlistItem } from "@/lib/types";

export default function WishlistScreen() {
  const { data: session, isPending } = authClient.useSession();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState<string | null>(null);
  const setCartCount = useSetCartCount();

  function refresh() {
    api
      .get<WishlistItem[]>("/api/wishlist")
      .then(setItems)
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useEffect(() => { refresh(); }, []);

  async function removeFromWishlist(productId: string) {
    await api.delete(`/api/wishlist/${productId}`).catch(() => {});
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }

  async function addToCart(productId: string) {
    setAddingToCart(productId);
    try {
      await api.post("/api/cart", { productId, quantity: 1 });
      const updated = await api.get<{ length: number }>("/api/cart");
      // Refresh cart count
      api.get<Array<{ quantity: number }>>("/api/cart").then((items) =>
        setCartCount(items.reduce((s, i) => s + i.quantity, 0))
      );
    } catch {}
    setAddingToCart(null);
  }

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
          Wishlist
        </Text>
        <View className="flex-1 items-center justify-center gap-4 px-8">
          <Ionicons name="heart-outline" size={64} color="#d4d4d8" />
          <Text className="text-xl font-bold text-zinc-900 dark:text-white text-center">
            Sign in to save items
          </Text>
          <Text className="text-sm text-zinc-400 text-center">
            Save your favorite products to your wishlist and access them anywhere.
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
        Wishlist
      </Text>

      {items.length === 0 ? (
        <View className="flex-1 items-center justify-center gap-3">
          <Ionicons name="heart-outline" size={64} color="#d4d4d8" />
          <Text className="text-zinc-400 text-base">No saved items yet</Text>
          <Pressable
            className="bg-violet-600 rounded-xl px-6 py-3 mt-2 active:bg-violet-700"
            onPress={() => router.push("/(tabs)/search" as Href)}
          >
            <Text className="text-white font-semibold">Browse Products</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => i._id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const p = item.product;
            if (!p) return null;
            return (
              <View className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 overflow-hidden flex-row">
                <Pressable onPress={() => router.push(`/product/${p._id}` as Href)}>
                  <Image
                    source={{ uri: p.images[0] }}
                    style={{ width: 100, height: 100 }}
                    contentFit="cover"
                  />
                </Pressable>
                <View className="flex-1 p-3">
                  <Text
                    className="text-sm font-semibold text-zinc-900 dark:text-white leading-tight"
                    numberOfLines={2}
                  >
                    {p.name}
                  </Text>
                  <Text className="text-xs text-zinc-400 mt-0.5 mb-1">
                    {p.brand}
                  </Text>
                  <StarRating rating={p.rating} size={10} />
                  <View className="flex-row items-center justify-between mt-2">
                    <View className="flex-row items-baseline gap-1">
                      <Text className="text-base font-bold text-violet-600">
                        ${p.price.toFixed(2)}
                      </Text>
                      {p.compareAtPrice && (
                        <Text className="text-xs text-zinc-400 line-through">
                          ${p.compareAtPrice.toFixed(2)}
                        </Text>
                      )}
                    </View>
                    <View className="flex-row gap-2">
                      <Pressable
                        className="bg-violet-600 active:bg-violet-700 rounded-lg px-3 py-1.5 disabled:opacity-50"
                        disabled={addingToCart === p._id}
                        onPress={() => addToCart(p._id)}
                      >
                        {addingToCart === p._id ? (
                          <ActivityIndicator size="small" color="white" />
                        ) : (
                          <Text className="text-white text-xs font-semibold">
                            Add to Cart
                          </Text>
                        )}
                      </Pressable>
                      <Pressable
                        className="p-1.5 active:opacity-60"
                        onPress={() => removeFromWishlist(p._id)}
                      >
                        <Ionicons name="heart" size={20} color="#ef4444" />
                      </Pressable>
                    </View>
                  </View>
                </View>
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}
