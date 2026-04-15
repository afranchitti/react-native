import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import type { Href } from "expo-router";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api-client";
import { useSetCartCount } from "@/lib/cart-context";
import type { CartItem, Order, ShippingAddress } from "@/lib/types";

function Field({
  label,
  value,
  onChange,
  placeholder,
  keyboardType,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  autoComplete?: "postal-code" | "street-address" | "name" | "email" | "off";
}) {
  return (
    <View>
      <Text className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
        {label}
      </Text>
      <TextInput
        className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white"
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#a1a1aa"
        keyboardType={keyboardType}
        autoComplete={autoComplete}
      />
    </View>
  );
}

export default function CheckoutScreen() {
  const { data: session, isPending } = authClient.useSession();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const setCartCount = useSetCartCount();

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/(auth)/sign-in" as Href);
    }
  }, [session?.user?.id, isPending]);

  const [addr, setAddr] = useState<ShippingAddress>({
    name: session?.user.name ?? "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    zip: "",
    country: "US",
  });

  useEffect(() => {
    api
      .get<CartItem[]>("/api/cart")
      .then(setCart)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (session?.user.name) setAddr((a) => ({ ...a, name: session.user.name ?? "" }));
  }, [session?.user.name]);

  const subtotal = cart.reduce((s, i) => s + (i.product?.price ?? 0) * i.quantity, 0);
  const shipping = subtotal >= 99 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  function field(key: keyof ShippingAddress) {
    return (v: string) => setAddr((a) => ({ ...a, [key]: v }));
  }

  async function placeOrder() {
    const required: (keyof ShippingAddress)[] = ["name", "line1", "city", "state", "zip"];
    if (required.some((k) => !(addr[k] ?? "").trim())) {
      Alert.alert("Missing info", "Please fill in all required address fields.");
      return;
    }
    setPlacing(true);
    try {
      const order = await api.post<Order>("/api/orders", {
        shippingAddress: addr,
      });
      setCartCount(0);
      router.replace(`/checkout/confirmation?orderId=${order._id}` as Href);
    } catch (err: unknown) {
      Alert.alert("Order failed", (err as Error).message ?? "Please try again.");
    }
    setPlacing(false);
  }

  if (loading) {
    return (
      <View className="flex-1 bg-white dark:bg-zinc-950 items-center justify-center">
        <ActivityIndicator color="#7c3aed" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        className="flex-1 bg-zinc-50 dark:bg-zinc-950"
        contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Order summary */}
        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-100 dark:border-zinc-800">
          <Text className="text-base font-bold text-zinc-900 dark:text-white mb-3">
            Order Summary ({cart.length} {cart.length === 1 ? "item" : "items"})
          </Text>
          {cart.map((item) => (
            <View key={item._id} className="flex-row justify-between py-1.5">
              <Text className="text-sm text-zinc-600 dark:text-zinc-400 flex-1 mr-4" numberOfLines={1}>
                {item.product?.name} × {item.quantity}
              </Text>
              <Text className="text-sm font-medium text-zinc-900 dark:text-white">
                ${((item.product?.price ?? 0) * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}
          <View className="h-px bg-zinc-100 dark:bg-zinc-800 my-2" />
          {[
            { label: "Subtotal", value: `$${subtotal.toFixed(2)}` },
            { label: "Shipping", value: shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}` },
            { label: "Tax", value: `$${tax.toFixed(2)}` },
          ].map(({ label, value }) => (
            <View key={label} className="flex-row justify-between py-0.5">
              <Text className="text-sm text-zinc-500 dark:text-zinc-400">{label}</Text>
              <Text className="text-sm text-zinc-800 dark:text-zinc-200 font-medium">{value}</Text>
            </View>
          ))}
          <View className="h-px bg-zinc-100 dark:bg-zinc-800 my-2" />
          <View className="flex-row justify-between">
            <Text className="text-base font-bold text-zinc-900 dark:text-white">Total</Text>
            <Text className="text-base font-bold text-violet-600">${total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Shipping address */}
        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-100 dark:border-zinc-800 gap-3">
          <Text className="text-base font-bold text-zinc-900 dark:text-white">
            Shipping Address
          </Text>
          <Field label="Full Name *" value={addr.name} onChange={field("name")} autoComplete="name" />
          <Field label="Address Line 1 *" value={addr.line1} onChange={field("line1")} placeholder="123 Main St" autoComplete="street-address" />
          <Field label="Address Line 2" value={addr.line2 ?? ""} onChange={field("line2")} placeholder="Apt, suite, etc." />
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Field label="City *" value={addr.city} onChange={field("city")} placeholder="San Francisco" />
            </View>
            <View className="w-20">
              <Field label="State *" value={addr.state} onChange={field("state")} placeholder="CA" />
            </View>
          </View>
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Field label="ZIP *" value={addr.zip} onChange={field("zip")} placeholder="94105" keyboardType="numeric" autoComplete="postal-code" />
            </View>
            <View className="w-20">
              <Field label="Country" value={addr.country} onChange={field("country")} placeholder="US" />
            </View>
          </View>
        </View>

        {/* Payment (mock) */}
        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-100 dark:border-zinc-800 gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-base font-bold text-zinc-900 dark:text-white">Payment</Text>
            <View className="bg-green-100 rounded-full px-2 py-0.5">
              <Text className="text-xs font-semibold text-green-700">Sandbox</Text>
            </View>
          </View>
          <Field label="Card Number" value="4242 4242 4242 4242" onChange={() => {}} placeholder="4242 4242 4242 4242" keyboardType="numeric" />
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Field label="Expiry" value="12/26" onChange={() => {}} placeholder="MM/YY" />
            </View>
            <View className="w-24">
              <Field label="CVV" value="123" onChange={() => {}} placeholder="123" keyboardType="numeric" />
            </View>
          </View>
          <Text className="text-xs text-zinc-400 text-center">
            Test mode — no real payment is processed
          </Text>
        </View>

        {/* Place order */}
        <Pressable
          className="bg-violet-600 active:bg-violet-700 disabled:opacity-60 rounded-xl py-4 items-center"
          onPress={placeOrder}
          disabled={placing || cart.length === 0}
        >
          {placing ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-base">
              Place Order — ${total.toFixed(2)}
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
