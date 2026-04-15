import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { router } from "expo-router";
import type { Href } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { ProductCard } from "@/components/ProductCard";
import { api } from "@/lib/api-client";
import { useCartCount } from "@/lib/cart-context";
import type { Category, Product } from "@/lib/types";

function Section({
  title,
  onSeeAll,
  children,
}: {
  title: string;
  onSeeAll?: () => void;
  children: React.ReactNode;
}) {
  return (
    <View className="mb-6">
      <View className="flex-row items-center justify-between px-4 mb-3">
        <Text className="text-lg font-bold text-zinc-900 dark:text-white">
          {title}
        </Text>
        {onSeeAll && (
          <Pressable onPress={onSeeAll}>
            <Text className="text-sm text-violet-600 dark:text-violet-400 font-semibold">
              See all
            </Text>
          </Pressable>
        )}
      </View>
      {children}
    </View>
  );
}

export default function HomeScreen() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [onSale, setOnSale] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { cartCount } = useCartCount();

  useEffect(() => {
    Promise.all([
      api.get<Category[]>("/api/categories"),
      api.get<{ products: Product[] }>("/api/products?featured=true&limit=8"),
      api.get<{ products: Product[] }>("/api/products?new=true&limit=8"),
      api.get<{ products: Product[] }>("/api/products?limit=20"),
    ])
      .then(([cats, feat, newArr, all]) => {
        setCategories(cats);
        setFeatured(feat.products);
        setNewArrivals(newArr.products);
        // On sale = those with compareAtPrice
        setOnSale(
          all.products.filter((p) => p.compareAtPrice).slice(0, 8)
        );
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white dark:bg-zinc-950 items-center justify-center">
        <ActivityIndicator size="large" color="#7c3aed" />
      </SafeAreaView>
    );
  }

  const heroBanner = featured[0];

  return (
    <SafeAreaView className="flex-1 bg-zinc-50 dark:bg-zinc-950" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 bg-white dark:bg-zinc-950 border-b border-zinc-100 dark:border-zinc-800">
        <Text className="text-xl font-bold text-violet-600 dark:text-violet-400">
          TechShop
        </Text>
        <Pressable
          className="relative p-1"
          onPress={() => router.push("/(tabs)/cart" as Href)}
        >
          <Ionicons name="cart-outline" size={26} color="#7c3aed" />
          {cartCount > 0 && (
            <View
              className="absolute bg-red-500 rounded-full items-center justify-center"
              style={{ top: 0, right: 0, width: 16, height: 16 }}
            >
              <Text className="text-white font-bold" style={{ fontSize: 9 }}>
                {cartCount > 9 ? "9+" : cartCount}
              </Text>
            </View>
          )}
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Search bar */}
        <Pressable
          className="mx-4 mt-4 mb-5 flex-row items-center gap-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 active:opacity-70"
          onPress={() => router.push("/(tabs)/search" as Href)}
        >
          <Ionicons name="search-outline" size={18} color="#a1a1aa" />
          <Text className="text-zinc-400 dark:text-zinc-500 text-base flex-1">
            Search products…
          </Text>
        </Pressable>

        {/* Hero Banner */}
        {heroBanner && (
          <Pressable
            className="mx-4 mb-6 rounded-2xl overflow-hidden active:opacity-90"
            onPress={() => router.push(`/product/${heroBanner._id}` as Href)}
          >
            <Image
              source={{ uri: heroBanner.images[0] }}
              style={{ height: 190 }}
              contentFit="cover"
              transition={300}
            />
            <View
              className="absolute inset-0 rounded-2xl justify-end p-4"
              style={{ backgroundColor: "rgba(0,0,0,0.38)" }}
            >
              <Text className="text-white text-xs font-semibold uppercase tracking-widest mb-1">
                Featured
              </Text>
              <Text
                className="text-white text-xl font-bold leading-tight mb-2"
                numberOfLines={2}
              >
                {heroBanner.name}
              </Text>
              <View className="flex-row items-center gap-3">
                <Text className="text-white text-lg font-bold">
                  ${heroBanner.price.toFixed(2)}
                </Text>
                <View className="bg-violet-600 rounded-full px-3 py-1">
                  <Text className="text-white text-xs font-semibold">
                    Shop Now
                  </Text>
                </View>
              </View>
            </View>
          </Pressable>
        )}

        {/* Categories */}
        <Section title="Categories">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
          >
            {categories.map((cat) => (
              <Pressable
                key={cat._id}
                className="items-center active:opacity-70"
                style={{ width: 72 }}
                onPress={() => router.push(`/category/${cat.slug}` as Href)}
              >
                <Image
                  source={{ uri: cat.image }}
                  style={{ width: 64, height: 64, borderRadius: 32 }}
                  contentFit="cover"
                  transition={200}
                />
                <Text
                  className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mt-1.5 text-center"
                  numberOfLines={2}
                >
                  {cat.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </Section>

        {/* Featured */}
        {featured.length > 0 && (
          <Section
            title="Featured"
            onSeeAll={() => router.push("/(tabs)/search" as Href)}
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
            >
              {featured.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </ScrollView>
          </Section>
        )}

        {/* New Arrivals */}
        {newArrivals.length > 0 && (
          <Section title="New Arrivals">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
            >
              {newArrivals.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </ScrollView>
          </Section>
        )}

        {/* On Sale */}
        {onSale.length > 0 && (
          <Section title="On Sale 🏷️">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
            >
              {onSale.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </ScrollView>
          </Section>
        )}

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}
