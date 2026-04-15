import { View, Text } from "react-native";
import { FontAwesome } from "@expo/vector-icons";

interface Props {
  rating: number;
  reviewCount?: number;
  size?: number;
}

export function StarRating({ rating, reviewCount, size = 12 }: Props) {
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.5;

  return (
    <View className="flex-row items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => {
        const name =
          i < full ? "star" : i === full && hasHalf ? "star-half-o" : "star-o";
        return (
          <FontAwesome key={i} name={name} size={size} color="#f59e0b" />
        );
      })}
      {reviewCount !== undefined && (
        <Text className="text-xs text-zinc-400 dark:text-zinc-500 ml-1">
          ({reviewCount.toLocaleString()})
        </Text>
      )}
    </View>
  );
}
