import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { StarRating } from "@/components/StarRating";
import { api } from "@/lib/api-client";
import { useSetCartCount } from "@/lib/cart-context";
import type { Product } from "@/lib/types";

const { width: SCREEN_W } = Dimensions.get("window");

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgIndex, setImgIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [specsExpanded, setSpecsExpanded] = useState(false);
  const setCartCount = useSetCartCount();

  useEffect(() => {
    if (!id) return;
    api
      .get<Product>(`/api/products/${id}`)
      .then(setProduct)
      .catch(() => Alert.alert("Error", "Product not found"))
      .finally(() => setLoading(false));

    // Check wishlist status
    api
      .get<Array<{ productId: string }>>("/api/wishlist")
      .then((items) => setWishlisted(items.some((i) => i.productId === id)))
      .catch(() => {});
  }, [id]);

  async function handleAddToCart() {
    if (!product) return;
    setAddingToCart(true);
    try {
      await api.post("/api/cart", { productId: product._id, quantity: qty });
      const updated = await api.get<Array<{ quantity: number }>>("/api/cart");
      setCartCount(updated.reduce((s, i) => s + i.quantity, 0));
      Alert.alert("Added to cart", `${product.name} × ${qty}`);
    } catch {
      Alert.alert("Error", "Could not add to cart. Please try again.");
    }
    setAddingToCart(false);
  }

  async function toggleWishlist() {
    if (!product) return;
    if (wishlisted) {
      await api.delete(`/api/wishlist/${product._id}`).catch(() => {});
      setWishlisted(false);
    } else {
      await api.post("/api/wishlist", { productId: product._id }).catch(() => {});
      setWishlisted(true);
    }
  }

  if (loading) {
    return (
      <View className="flex-1 bg-white dark:bg-zinc-950 items-center justify-center">
        <ActivityIndicator color="#7c3aed" />
      </View>
    );
  }

  if (!product) return null;

  const discount = product.compareAtPrice
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : null;

  return (
    <View className="flex-1 bg-white dark:bg-zinc-950">
      <ScrollView showsVerticalScrollIndicator={false} bounces>
        {/* Image gallery */}
        <View style={{ height: SCREEN_W * 0.8 }}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={({ nativeEvent }) => {
              const idx = Math.round(nativeEvent.contentOffset.x / SCREEN_W);
              setImgIndex(idx);
            }}
            scrollEventThrottle={16}
          >
            {product.images.map((uri, i) => (
              <Image
                key={i}
                source={{ uri }}
                style={{ width: SCREEN_W, height: SCREEN_W * 0.8 }}
                contentFit="cover"
                transition={200}
              />
            ))}
          </ScrollView>
          {/* Dot indicators */}
          {product.images.length > 1 && (
            <View className="absolute bottom-3 left-0 right-0 flex-row justify-center gap-1.5">
              {product.images.map((_, i) => (
                <View
                  key={i}
                  className={`rounded-full ${
                    i === imgIndex
                      ? "w-4 h-2 bg-violet-600"
                      : "w-2 h-2 bg-white/60"
                  }`}
                />
              ))}
            </View>
          )}
          {/* Wishlist button */}
          <Pressable
            className="absolute top-3 right-4 w-10 h-10 rounded-full bg-white/90 items-center justify-center shadow active:opacity-70"
            onPress={toggleWishlist}
          >
            <Ionicons
              name={wishlisted ? "heart" : "heart-outline"}
              size={22}
              color={wishlisted ? "#ef4444" : "#71717a"}
            />
          </Pressable>
          {discount && (
            <View className="absolute top-3 left-4 bg-red-500 rounded-full px-3 py-1">
              <Text className="text-white text-xs font-bold">-{discount}%</Text>
            </View>
          )}
        </View>

        <View className="px-4 pt-4 pb-32">
          {/* Brand & name */}
          <Text className="text-sm text-zinc-400 font-medium mb-1">{product.brand}</Text>
          <Text className="text-2xl font-bold text-zinc-900 dark:text-white leading-tight mb-3">
            {product.name}
          </Text>

          {/* Rating */}
          <View className="flex-row items-center gap-3 mb-4">
            <StarRating rating={product.rating} reviewCount={product.reviewCount} size={14} />
            <View
              className={`rounded-full px-2 py-0.5 ${
                product.stock > 0 ? "bg-green-100" : "bg-red-100"
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  product.stock > 0 ? "text-green-700" : "text-red-600"
                }`}
              >
                {product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock"}
              </Text>
            </View>
          </View>

          {/* Price */}
          <View className="flex-row items-baseline gap-2 mb-5">
            <Text className="text-3xl font-bold text-violet-600">
              ${product.price.toFixed(2)}
            </Text>
            {product.compareAtPrice && (
              <Text className="text-lg text-zinc-400 line-through">
                ${product.compareAtPrice.toFixed(2)}
              </Text>
            )}
          </View>

          {/* Qty selector */}
          <View className="flex-row items-center gap-4 mb-5">
            <Text className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Qty:</Text>
            <View className="flex-row items-center gap-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl px-3 py-2">
              <Pressable
                onPress={() => setQty(Math.max(1, qty - 1))}
                className="active:opacity-60"
              >
                <Ionicons name="remove" size={18} color="#71717a" />
              </Pressable>
              <Text className="text-base font-bold text-zinc-900 dark:text-white w-6 text-center">
                {qty}
              </Text>
              <Pressable
                onPress={() => setQty(Math.min(product.stock, qty + 1))}
                className="active:opacity-60"
              >
                <Ionicons name="add" size={18} color="#71717a" />
              </Pressable>
            </View>
          </View>

          {/* Description */}
          <View className="mb-5">
            <Text className="text-base font-bold text-zinc-900 dark:text-white mb-2">
              Description
            </Text>
            <Text className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {product.description}
            </Text>
          </View>

          {/* Specs */}
          {Object.keys(product.specs).length > 0 && (
            <View className="bg-zinc-50 dark:bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-100 dark:border-zinc-800">
              <Pressable
                className="flex-row items-center justify-between px-4 py-3 active:opacity-70"
                onPress={() => setSpecsExpanded((v) => !v)}
              >
                <Text className="text-base font-bold text-zinc-900 dark:text-white">
                  Specifications
                </Text>
                <Ionicons
                  name={specsExpanded ? "chevron-up" : "chevron-down"}
                  size={18}
                  color="#a1a1aa"
                />
              </Pressable>
              {specsExpanded &&
                Object.entries(product.specs).map(([key, value], i, arr) => (
                  <View
                    key={key}
                    className={`flex-row px-4 py-2.5 ${
                      i < arr.length - 1
                        ? "border-b border-zinc-100 dark:border-zinc-800"
                        : ""
                    }`}
                  >
                    <Text className="text-sm text-zinc-500 dark:text-zinc-400 w-36">
                      {key}
                    </Text>
                    <Text className="text-sm font-medium text-zinc-900 dark:text-white flex-1">
                      {value}
                    </Text>
                  </View>
                ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky add-to-cart bar */}
      <SafeAreaView
        edges={["bottom"]}
        className="absolute bottom-0 left-0 right-0 bg-white dark:bg-zinc-950 border-t border-zinc-100 dark:border-zinc-800 px-4 pt-3"
      >
        <Pressable
          className="bg-violet-600 active:bg-violet-700 disabled:opacity-60 rounded-xl py-4 items-center flex-row justify-center gap-2"
          onPress={handleAddToCart}
          disabled={addingToCart || product.stock === 0}
        >
          {addingToCart ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Ionicons name="cart-outline" size={20} color="white" />
              <Text className="text-white font-bold text-base">
                {product.stock === 0 ? "Out of Stock" : `Add to Cart — $${(product.price * qty).toFixed(2)}`}
              </Text>
            </>
          )}
        </Pressable>
      </SafeAreaView>
    </View>
  );
}
