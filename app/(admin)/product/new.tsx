import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { api } from "@/lib/api-client";

function Field({
  label,
  value,
  onChange,
  placeholder,
  keyboardType,
  multiline,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "numeric" | "decimal-pad";
  multiline?: boolean;
  required?: boolean;
}) {
  return (
    <View>
      <Text className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
        {label}
        {required && <Text className="text-red-500"> *</Text>}
      </Text>
      <TextInput
        className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white"
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#a1a1aa"
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
        textAlignVertical={multiline ? "top" : undefined}
        style={multiline ? { minHeight: 96 } : undefined}
      />
    </View>
  );
}

const CATEGORIES = [
  "smartphones", "laptops", "headphones", "tablets",
  "cameras", "gaming", "smart-home", "accessories",
];

export default function NewProductScreen() {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    brand: "",
    category: "smartphones",
    price: "",
    compareAtPrice: "",
    stock: "",
    description: "",
    images: "",
    featured: false,
    isNew: true,
  });

  function field(key: keyof typeof form) {
    return (v: string | boolean) => setForm((f) => ({ ...f, [key]: v }));
  }

  function slugify(name: string) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  async function handleSave() {
    if (!form.name.trim() || !form.brand.trim() || !form.price || !form.stock) {
      Alert.alert("Missing fields", "Name, brand, price, and stock are required.");
      return;
    }
    setSaving(true);
    try {
      const images = form.images
        .split("\n")
        .map((u) => u.trim())
        .filter(Boolean);

      await api.post("/api/products", {
        name: form.name.trim(),
        slug: slugify(form.name),
        brand: form.brand.trim(),
        category: form.category,
        price: parseFloat(form.price),
        compareAtPrice: form.compareAtPrice ? parseFloat(form.compareAtPrice) : undefined,
        stock: parseInt(form.stock),
        description: form.description.trim(),
        images: images.length ? images : ["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80"],
        specs: {},
        rating: 0,
        reviewCount: 0,
        featured: form.featured,
        isNew: form.isNew,
      });
      Alert.alert("Success", "Product created!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err: unknown) {
      Alert.alert("Error", (err as Error).message ?? "Failed to create product.");
    }
    setSaving(false);
  }

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        className="flex-1 bg-zinc-50 dark:bg-zinc-950"
        contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-100 dark:border-zinc-800 gap-4">
          <Text className="text-base font-bold text-zinc-900 dark:text-white">Basic Info</Text>
          <Field label="Product Name" value={form.name} onChange={field("name")} placeholder="iPhone 16 Pro" required />
          <Field label="Brand" value={form.brand} onChange={field("brand")} placeholder="Apple" required />

          {/* Category picker */}
          <View>
            <Text className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
              Category *
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <Pressable
                  key={cat}
                  className={`px-3 py-1.5 rounded-full border ${
                    form.category === cat
                      ? "bg-violet-600 border-violet-600"
                      : "bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                  } active:opacity-70`}
                  onPress={() => field("category")(cat)}
                >
                  <Text
                    className={`text-xs font-medium capitalize ${
                      form.category === cat ? "text-white" : "text-zinc-600 dark:text-zinc-300"
                    }`}
                  >
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Field label="Description" value={form.description} onChange={field("description")} placeholder="Product description…" multiline />
        </View>

        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-100 dark:border-zinc-800 gap-4">
          <Text className="text-base font-bold text-zinc-900 dark:text-white">Pricing & Stock</Text>
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Field label="Price" value={form.price} onChange={field("price")} placeholder="999.99" keyboardType="decimal-pad" required />
            </View>
            <View className="flex-1">
              <Field label="Compare At" value={form.compareAtPrice} onChange={field("compareAtPrice")} placeholder="1299.00" keyboardType="decimal-pad" />
            </View>
          </View>
          <Field label="Stock Qty" value={form.stock} onChange={field("stock")} placeholder="100" keyboardType="numeric" required />
        </View>

        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-100 dark:border-zinc-800 gap-4">
          <Text className="text-base font-bold text-zinc-900 dark:text-white">Images</Text>
          <Field
            label="Image URLs (one per line)"
            value={form.images}
            onChange={field("images")}
            placeholder={"https://images.unsplash.com/...\nhttps://images.unsplash.com/..."}
            multiline
          />
        </View>

        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-100 dark:border-zinc-800 gap-4">
          <Text className="text-base font-bold text-zinc-900 dark:text-white">Flags</Text>
          {[
            { label: "Featured on home screen", key: "featured" as const },
            { label: "Mark as New Arrival", key: "isNew" as const },
          ].map(({ label, key }) => (
            <View key={key} className="flex-row items-center justify-between">
              <Text className="text-sm text-zinc-700 dark:text-zinc-300">{label}</Text>
              <Switch
                value={form[key] as boolean}
                onValueChange={field(key)}
                trackColor={{ true: "#7c3aed" }}
              />
            </View>
          ))}
        </View>

        <Pressable
          className="bg-violet-600 active:bg-violet-700 disabled:opacity-60 rounded-xl py-4 items-center"
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-base">Create Product</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
