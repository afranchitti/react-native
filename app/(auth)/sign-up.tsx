import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, type Href } from "expo-router";
import { FontAwesome } from "@expo/vector-icons";
import { authClient } from "@/lib/auth-client";

export default function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSignUp = async () => {
    setError("");
    setLoading(true);

    const { error } = await authClient.signUp.email({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message ?? "Sign up failed. Please try again.");
    }
    // On success, useSession in _layout.tsx reactively updates
    // and redirects the user to "/" automatically.
  };

  const handleGoogleSignUp = async () => {
    setError("");
    setGoogleLoading(true);

    const { error } = await authClient.signIn.social({
      provider: "google",
      // The expo plugin converts "/" to the deep link "myapp://" on native.
      callbackURL: "/",
    });

    setGoogleLoading(false);

    if (error) {
      setError(error.message ?? "Google sign in failed. Please try again.");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-zinc-950">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-1 justify-center px-6"
          keyboardShouldPersistTaps="handled"
        >
          {/* Heading */}
          <Text className="text-3xl font-bold text-zinc-900 dark:text-white mb-2">
            Create account
          </Text>
          <Text className="text-base text-zinc-500 dark:text-zinc-400 mb-8">
            Get started for free
          </Text>

          {/* Google button */}
          <Pressable
            className="w-full flex-row items-center justify-center gap-3 border border-zinc-300 dark:border-zinc-700 rounded-xl py-3.5 bg-white dark:bg-zinc-900 active:bg-zinc-50 dark:active:bg-zinc-800 disabled:opacity-60 mb-6"
            onPress={handleGoogleSignUp}
            disabled={googleLoading || loading}
          >
            {googleLoading ? (
              <ActivityIndicator color="#6d28d9" />
            ) : (
              <>
                <FontAwesome name="google" size={18} color="#EA4335" />
                <Text className="text-base font-semibold text-zinc-800 dark:text-zinc-100">
                  Continue with Google
                </Text>
              </>
            )}
          </Pressable>

          {/* Divider */}
          <View className="flex-row items-center mb-6">
            <View className="flex-1 h-px bg-zinc-200 dark:bg-zinc-700" />
            <Text className="mx-3 text-sm text-zinc-400 dark:text-zinc-500">
              or
            </Text>
            <View className="flex-1 h-px bg-zinc-200 dark:bg-zinc-700" />
          </View>

          {/* Form */}
          <View className="gap-4">
            <View>
              <Text className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Name
              </Text>
              <TextInput
                className="w-full border border-zinc-300 dark:border-zinc-700 rounded-xl px-4 py-3 text-base text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900"
                placeholder="John Doe"
                placeholderTextColor="#a1a1aa"
                value={name}
                onChangeText={setName}
                autoComplete="name"
                autoCorrect={false}
              />
            </View>

            <View>
              <Text className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Email
              </Text>
              <TextInput
                className="w-full border border-zinc-300 dark:border-zinc-700 rounded-xl px-4 py-3 text-base text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900"
                placeholder="you@example.com"
                placeholderTextColor="#a1a1aa"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                autoCorrect={false}
              />
            </View>

            <View>
              <Text className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Password
              </Text>
              <TextInput
                className="w-full border border-zinc-300 dark:border-zinc-700 rounded-xl px-4 py-3 text-base text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900"
                placeholder="••••••••"
                placeholderTextColor="#a1a1aa"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="new-password"
              />
            </View>

            {/* Error message */}
            {error ? (
              <View className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3">
                <Text className="text-sm text-red-600 dark:text-red-400">
                  {error}
                </Text>
              </View>
            ) : null}

            {/* Submit button */}
            <Pressable
              className="w-full bg-violet-600 active:bg-violet-700 disabled:opacity-60 rounded-xl py-3.5 items-center mt-2"
              onPress={handleSignUp}
              disabled={loading || googleLoading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-base font-semibold text-white">
                  Create Account
                </Text>
              )}
            </Pressable>
          </View>

          {/* Sign-in link */}
          <View className="flex-row justify-center mt-6">
            <Text className="text-zinc-500 dark:text-zinc-400">
              Already have an account?{" "}
            </Text>
            <Link href={"/(auth)/sign-in" as Href} asChild>
              <Pressable>
                <Text className="text-violet-600 dark:text-violet-400 font-semibold">
                  Sign In
                </Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
