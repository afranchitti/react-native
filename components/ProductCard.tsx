import { Pressable, Text, View } from "react-native";
import { Image } from "expo-image";
import { router, type Href } from "expo-router";
import { StarRating } from "@/components/StarRating";
import type { Product } from "@/lib/types";

interface Props {
  product: Product;
  width?: number;
}

export function ProductCard({ product, width = 168 }: Props) {
  const discount = product.compareAtPrice
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : null;

  return (
    <Pressable
      style={{ width }}
      className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-100 dark:border-zinc-800 active:opacity-80"
      onPress={() => router.push(`/product/${product._id}` as Href)}
    >
      {/* Image */}
      <View className="relative">
        <Image
          source={{ uri: product.images[0] }}
          style={{ width, height: Math.round(width * 0.72) }}
          contentFit="cover"
          transition={200}
        />
        {discount && (
          <View className="absolute top-2 left-2 bg-red-500 rounded-full px-2 py-0.5">
            <Text className="text-white text-xs font-bold">-{discount}%</Text>
          </View>
        )}
        {product.isNew && !discount && (
          <View className="absolute top-2 left-2 bg-violet-600 rounded-full px-2 py-0.5">
            <Text className="text-white text-xs font-bold">NEW</Text>
          </View>
        )}
      </View>

      {/* Details */}
      <View className="p-3">
        <Text className="text-xs text-zinc-400 dark:text-zinc-500 mb-0.5">
          {product.brand}
        </Text>
        <Text
          className="text-sm font-semibold text-zinc-900 dark:text-white leading-tight mb-1.5"
          numberOfLines={2}
        >
          {product.name}
        </Text>
        <StarRating rating={product.rating} size={10} />
        <View className="flex-row items-baseline gap-1.5 mt-1.5">
          <Text className="text-base font-bold text-zinc-900 dark:text-white">
            ${product.price.toFixed(2)}
          </Text>
          {product.compareAtPrice && (
            <Text className="text-xs text-zinc-400 line-through">
              ${product.compareAtPrice.toFixed(2)}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}
