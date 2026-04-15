import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
import { api } from "@/lib/api-client";
import type { Product } from "@/lib/types";

export default function AdminProductsScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  function refresh() {
    setLoading(true);
    api
      .get<{ products: Product[] }>("/api/products?limit=100&sort=newest")
      .then(({ products }) => setProducts(products))
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  useEffect(() => { refresh(); }, []);

  function confirmDelete(product: Product) {
    Alert.alert(
      "Delete Product",
      `Are you sure you want to delete "${product.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setDeleting(product._id);
            try {
              await api.delete(`/api/products/${product._id}`);
              setProducts((prev) => prev.filter((p) => p._id !== product._id));
            } catch {
              Alert.alert("Error", "Failed to delete product.");
            }
            setDeleting(null);
          },
        },
      ]
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-zinc-50 dark:bg-zinc-950" edges={["bottom"]}>
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#7c3aed" />
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(p) => p._id}
          contentContainerStyle={{ padding: 12, gap: 10, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Text className="text-xs text-zinc-400 mb-1 px-1">
              {products.length} products
            </Text>
          }
          renderItem={({ item }) => (
            <View className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 flex-row overflow-hidden">
              <Image
                source={{ uri: item.images[0] }}
                style={{ width: 72, height: 72 }}
                contentFit="cover"
              />
              <View className="flex-1 px-3 py-2 justify-center">
                <Text
                  className="text-sm font-semibold text-zinc-900 dark:text-white"
                  numberOfLines={1}
                >
                  {item.name}
                </Text>
                <Text className="text-xs text-zinc-400 mt-0.5">
                  {item.brand} · {item.category}
                </Text>
                <View className="flex-row items-center gap-3 mt-1">
                  <Text className="text-sm font-bold text-violet-600">
                    ${item.price.toFixed(2)}
                  </Text>
                  <Text
                    className={`text-xs ${item.stock > 0 ? "text-green-600" : "text-red-500"}`}
                  >
                    {item.stock > 0 ? `${item.stock} in stock` : "Out of stock"}
                  </Text>
                </View>
              </View>
              <View className="flex-col justify-center gap-1 pr-2">
                <Pressable
                  className="w-8 h-8 rounded-full bg-violet-100 dark:bg-violet-900 items-center justify-center active:opacity-70"
                  onPress={() => router.push(`/(admin)/product/${item._id}` as Href)}
                >
                  <Ionicons name="pencil-outline" size={14} color="#7c3aed" />
                </Pressable>
                <Pressable
                  className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900 items-center justify-center active:opacity-70"
                  disabled={deleting === item._id}
                  onPress={() => confirmDelete(item)}
                >
                  {deleting === item._id ? (
                    <ActivityIndicator size="small" color="#ef4444" />
                  ) : (
                    <Ionicons name="trash-outline" size={14} color="#ef4444" />
                  )}
                </Pressable>
              </View>
            </View>
          )}
        />
      )}

      {/* FAB */}
      <Pressable
        className="absolute bottom-8 right-5 w-14 h-14 rounded-full bg-violet-600 active:bg-violet-700 items-center justify-center shadow-lg"
        onPress={() => router.push("/(admin)/product/new" as Href)}
      >
        <Ionicons name="add" size={28} color="white" />
      </Pressable>
    </SafeAreaView>
  );
}
