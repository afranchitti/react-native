import { Stack } from "expo-router";

// Auth group: sign-in and sign-up screens with no header chrome.
// The root _layout.tsx redirects authenticated users away from this group.
export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
