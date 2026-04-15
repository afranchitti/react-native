import { Stack } from "expo-router";

export default function CheckoutLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{ headerShown: true, title: "Checkout", headerBackTitle: "Cart" }}
      />
      <Stack.Screen
        name="confirmation"
        options={{ headerShown: false }}
      />
    </Stack>
  );
}
