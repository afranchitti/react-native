import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import type { Href } from "expo-router";
import { ProductCard } from "@/components/ProductCard";
import { api } from "@/lib/api-client";
import type { Category, Product } from "@/lib/types";

const SORTS = [
  { label: "Newest", value: "newest" },
  { label: "Price ↑", value: "price_asc" },
  { label: "Price ↓", value: "price_desc" },
  { label: "Rating", value: "rating" },
];

export default function SearchScreen() {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    api.get<Category[]>("/api/categories").then(setCategories).catch(() => {});
    fetchProducts("", "", "newest");
  }, []);

  function fetchProducts(q: string, cat: string, s: string) {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("search", q);
    if (cat) params.set("category", cat);
    params.set("sort", s);
    params.set("limit", "40");
    api
      .get<{ products: Product[]; total: number }>(`/api/products?${params}`)
      .then(({ products, total }) => {
        setProducts(products);
        setTotal(total);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }

  function handleQueryChange(text: string) {
    setQuery(text);
    setSuggestions([]);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (text.length < 2) {
      if (!text) fetchProducts("", category, sort);
      return;
    }
    debounceRef.current = setTimeout(() => {
      // Fetch suggestions (lightweight — just top 5)
      api
        .get<{ products: Product[] }>(
          `/api/products?search=${encodeURIComponent(text)}&limit=5`
        )
        .then(({ products }) => setSuggestions(products))
        .catch(() => {});
    }, 300);
  }

  function handleSubmit() {
    setSuggestions([]);
    fetchProducts(query, category, sort);
  }

  function handleSuggestionTap(p: Product) {
    setSuggestions([]);
    router.push(`/product/${p._id}` as Href);
  }

  function handleCategoryToggle(slug: string) {
    const next = category === slug ? "" : slug;
    setCategory(next);
    fetchProducts(query, next, sort);
  }

  function handleSortChange(s: string) {
    setSort(s);
    fetchProducts(query, category, s);
  }

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-zinc-950" edges={["top"]}>
      {/* Search bar */}
      <View className="px-4 pt-3 pb-2">
        <View className="flex-row items-center gap-2 bg-zinc-100 dark:bg-zinc-900 rounded-xl px-3 py-2.5">
          <Ionicons name="search-outline" size={18} color="#a1a1aa" />
          <TextInput
            className="flex-1 text-base text-zinc-900 dark:text-white"
            placeholder="Search products, brands…"
            placeholderTextColor="#a1a1aa"
            value={query}
            onChangeText={handleQueryChange}
            onSubmitEditing={handleSubmit}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <Pressable onPress={() => { setQuery(""); setSuggestions([]); fetchProducts("", category, sort); }}>
              <Ionicons name="close-circle" size={18} color="#a1a1aa" />
            </Pressable>
          )}
        </View>

        {/* Autocomplete suggestions */}
        {suggestions.length > 0 && (
          <View className="absolute top-16 left-4 right-4 bg-white dark:bg-zinc-900 rounded-xl shadow-lg border border-zinc-100 dark:border-zinc-800 z-10 overflow-hidden">
            {suggestions.map((p) => (
              <Pressable
                key={p._id}
                className="flex-row items-center gap-3 px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 active:bg-zinc-50 dark:active:bg-zinc-800"
                onPress={() => handleSuggestionTap(p)}
              >
                <Ionicons name="search-outline" size={14} color="#a1a1aa" />
                <View className="flex-1">
                  <Text className="text-sm text-zinc-900 dark:text-white font-medium" numberOfLines={1}>
                    {p.name}
                  </Text>
                  <Text className="text-xs text-zinc-400">{p.brand}</Text>
                </View>
                <Text className="text-sm font-semibold text-violet-600">
                  ${p.price.toFixed(2)}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {/* Category filter chips */}
      <View className="px-4 mb-2">
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[{ _id: "", name: "All", slug: "" }, ...categories]}
          keyExtractor={(c) => c._id}
          contentContainerStyle={{ gap: 8 }}
          renderItem={({ item }) => {
            const active = category === item.slug;
            return (
              <Pressable
                className={`px-3 py-1.5 rounded-full border ${
                  active
                    ? "bg-violet-600 border-violet-600"
                    : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700"
                } active:opacity-70`}
                onPress={() => handleCategoryToggle(item.slug)}
              >
                <Text
                  className={`text-sm font-medium ${
                    active ? "text-white" : "text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  {item.name}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>

      {/* Sort chips */}
      <View className="px-4 mb-3">
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={SORTS}
          keyExtractor={(s) => s.value}
          contentContainerStyle={{ gap: 8 }}
          renderItem={({ item }) => {
            const active = sort === item.value;
            return (
              <Pressable
                className={`px-3 py-1 rounded-full border ${
                  active
                    ? "bg-zinc-900 dark:bg-white border-zinc-900 dark:border-white"
                    : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700"
                } active:opacity-70`}
                onPress={() => handleSortChange(item.value)}
              >
                <Text
                  className={`text-xs font-semibold ${
                    active
                      ? "text-white dark:text-zinc-900"
                      : "text-zinc-600 dark:text-zinc-400"
                  }`}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>

      {/* Results count */}
      {!loading && (
        <Text className="text-xs text-zinc-400 px-4 mb-2">
          {total} {total === 1 ? "product" : "products"} found
        </Text>
      )}

      {/* Results grid */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#7c3aed" />
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(p) => p._id}
          numColumns={2}
          contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 24, gap: 12 }}
          columnWrapperStyle={{ gap: 12 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <ProductCard product={item} width={undefined} />
          )}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-20">
              <Ionicons name="search-outline" size={48} color="#d4d4d8" />
              <Text className="text-zinc-400 mt-3 text-base">No products found</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
