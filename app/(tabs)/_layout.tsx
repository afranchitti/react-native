import { Tabs } from "expo-router";
import { useEffect } from "react";
import { View, Text, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { authClient } from "@/lib/auth-client";
import { useCartCount, useSetCartCount } from "@/lib/cart-context";
import { api } from "@/lib/api-client";
import type { CartItem } from "@/lib/types";

function CartTabIcon({ color, size }: { color: string; size: number }) {
  const { cartCount } = useCartCount();
  return (
    <View>
      <Ionicons name="cart-outline" size={size} color={color} />
      {cartCount > 0 && (
        <View
          className="absolute bg-violet-600 rounded-full items-center justify-center"
          style={{ top: -4, right: -6, minWidth: 16, height: 16, paddingHorizontal: 3 }}
        >
          <Text className="text-white font-bold" style={{ fontSize: 9 }}>
            {cartCount > 99 ? "99+" : cartCount}
          </Text>
        </View>
      )}
    </View>
  );
}

export default function TabsLayout() {
  const { data: session } = authClient.useSession();
  const setCartCount = useSetCartCount();
  const userId = session?.user?.id;

  // Hydrate cart count when the signed-in user changes (stable primitive dep)
  useEffect(() => {
    if (!userId) return;
    api
      .get<CartItem[]>("/api/cart")
      .then((items) =>
        setCartCount(items.reduce((sum, item) => sum + item.quantity, 0))
      )
      .catch(() => {});
  }, [userId]);

  const tabBarStyle = {
    backgroundColor: Platform.OS === "ios" ? undefined : "white",
    borderTopColor: "#e4e4e7",
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#7c3aed",
        tabBarInactiveTintColor: "#a1a1aa",
        tabBarStyle,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "home" : "home-outline"} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: "Search",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "search" : "search-outline"} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: "Cart",
          tabBarIcon: ({ color, size }) => (
            <CartTabIcon color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="wishlist"
        options={{
          title: "Wishlist",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "heart" : "heart-outline"} size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "person" : "person-outline"} size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
