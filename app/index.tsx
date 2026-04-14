import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, type Href } from "expo-router";
import { Image } from "expo-image";
import { authClient } from "@/lib/auth-client";

function Avatar({ name, image }: { name?: string | null; image?: string | null }) {
  const initials = name
    ? name
        .trim()
        .split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  if (image) {
    return (
      <Image
        source={{ uri: image }}
        className="w-20 h-20 rounded-full"
        contentFit="cover"
        transition={200}
      />
    );
  }

  return (
    <View className="w-20 h-20 rounded-full bg-violet-100 dark:bg-violet-900 items-center justify-center">
      <Text className="text-2xl font-semibold text-violet-600 dark:text-violet-300">
        {initials}
      </Text>
    </View>
  );
}

export default function HomeScreen() {
  const { data: session } = authClient.useSession();

  const handleSignOut = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          // Explicitly navigate after sign-out so the transition is immediate.
          // The root layout's useSession watcher also handles this as a fallback.
          router.replace("/(auth)/sign-in" as Href);
        },
      },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-zinc-950">
      <View className="flex-1 px-6 pt-8">
        {/* User greeting */}
        <View className="flex-1">
          <Avatar name={session?.user.name} image={session?.user.image} />

          <Text className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-3 mt-6">
            Signed in
          </Text>
          <Text className="text-3xl font-bold text-zinc-900 dark:text-white mb-2">
            {session?.user.name
              ? `Hey, ${session.user.name.split(" ")[0]}!`
              : "Welcome!"}
          </Text>
          <Text className="text-base text-zinc-500 dark:text-zinc-400">
            {session?.user.email}
          </Text>
        </View>

        {/* Sign-out button */}
        <Pressable
          className="w-full border border-red-200 dark:border-red-900 active:bg-red-50 dark:active:bg-red-950 rounded-xl py-3.5 items-center mb-4"
          onPress={handleSignOut}
        >
          <Text className="text-base font-semibold text-red-600 dark:text-red-400">
            Sign Out
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
