import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useNavigation } from "expo-router";
import { ProductCard } from "@/components/ProductCard";
import { api } from "@/lib/api-client";
import type { Product } from "@/lib/types";
import { Ionicons } from "@expo/vector-icons";

const SORTS = [
  { label: "Newest", value: "newest" },
  { label: "Price ↑", value: "price_asc" },
  { label: "Price ↓", value: "price_desc" },
  { label: "Top Rated", value: "rating" },
];

export default function CategoryScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const navigation = useNavigation();
  const [products, setProducts] = useState<Product[]>([]);
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const title = slug
    ? slug
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ")
    : "";

  useEffect(() => {
    navigation.setOptions({ title });
  }, [title]);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api
      .get<{ products: Product[]; total: number }>(
        `/api/products?category=${slug}&sort=${sort}&limit=40`
      )
      .then(({ products, total }) => {
        setProducts(products);
        setTotal(total);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug, sort]);

  return (
    <SafeAreaView className="flex-1 bg-zinc-50 dark:bg-zinc-950" edges={["bottom"]}>
      {/* Sort bar */}
      <View className="px-4 py-2 bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800 flex-row gap-2">
        {SORTS.map((s) => {
          const active = sort === s.value;
          return (
            <Pressable
              key={s.value}
              className={`px-3 py-1.5 rounded-full border ${
                active
                  ? "bg-violet-600 border-violet-600"
                  : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700"
              } active:opacity-70`}
              onPress={() => setSort(s.value)}
            >
              <Text
                className={`text-xs font-semibold ${
                  active ? "text-white" : "text-zinc-600 dark:text-zinc-400"
                }`}
              >
                {s.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#7c3aed" />
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(p) => p._id}
          numColumns={2}
          contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: 24 }}
          columnWrapperStyle={{ gap: 12 }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Text className="text-xs text-zinc-400 mb-1 px-1">
              {total} products
            </Text>
          }
          renderItem={({ item }) => <ProductCard product={item} />}
          ListEmptyComponent={
            <View className="flex-1 items-center py-20">
              <Ionicons name="cube-outline" size={48} color="#d4d4d8" />
              <Text className="text-zinc-400 mt-3">No products in this category</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
