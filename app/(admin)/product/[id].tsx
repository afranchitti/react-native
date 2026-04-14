import { useEffect, useState } from "react";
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
import { router, useLocalSearchParams } from "expo-router";
import { api } from "@/lib/api-client";
import type { Product } from "@/lib/types";

function Field({
  label,
  value,
  onChange,
  placeholder,
  keyboardType,
  multiline,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  keyboardType?: "default" | "numeric" | "decimal-pad";
  multiline?: boolean;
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
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
        textAlignVertical={multiline ? "top" : undefined}
        style={multiline ? { minHeight: 96 } : undefined}
      />
    </View>
  );
}

export default function EditProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    brand: "",
    price: "",
    compareAtPrice: "",
    stock: "",
    description: "",
    images: "",
    featured: false,
    isNew: false,
  });

  useEffect(() => {
    if (!id) return;
    api
      .get<Product>(`/api/products/${id}`)
      .then((p) => {
        setProduct(p);
        setForm({
          name: p.name,
          brand: p.brand,
          price: String(p.price),
          compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : "",
          stock: String(p.stock),
          description: p.description,
          images: p.images.join("\n"),
          featured: p.featured,
          isNew: p.isNew,
        });
      })
      .catch(() => Alert.alert("Error", "Failed to load product"))
      .finally(() => setLoading(false));
  }, [id]);

  function field(key: keyof typeof form) {
    return (v: string | boolean) => setForm((f) => ({ ...f, [key]: v }));
  }

  async function handleSave() {
    if (!form.name.trim() || !form.price || !form.stock) {
      Alert.alert("Missing fields", "Name, price, and stock are required.");
      return;
    }
    setSaving(true);
    try {
      const images = form.images.split("\n").map((u) => u.trim()).filter(Boolean);
      await api.put(`/api/products/${id}`, {
        name: form.name.trim(),
        brand: form.brand.trim(),
        price: parseFloat(form.price),
        compareAtPrice: form.compareAtPrice ? parseFloat(form.compareAtPrice) : undefined,
        stock: parseInt(form.stock),
        description: form.description.trim(),
        images: images.length ? images : product?.images,
        featured: form.featured,
        isNew: form.isNew,
      });
      Alert.alert("Saved", "Product updated successfully.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err: unknown) {
      Alert.alert("Error", (err as Error).message ?? "Failed to save.");
    }
    setSaving(false);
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
        contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-100 dark:border-zinc-800 gap-4">
          <Text className="text-base font-bold text-zinc-900 dark:text-white">Basic Info</Text>
          <Field label="Product Name" value={form.name} onChange={field("name")} />
          <Field label="Brand" value={form.brand} onChange={field("brand")} />
          <Field label="Description" value={form.description} onChange={field("description")} multiline />
        </View>

        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-100 dark:border-zinc-800 gap-4">
          <Text className="text-base font-bold text-zinc-900 dark:text-white">Pricing & Stock</Text>
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Field label="Price" value={form.price} onChange={field("price")} keyboardType="decimal-pad" />
            </View>
            <View className="flex-1">
              <Field label="Compare At" value={form.compareAtPrice} onChange={field("compareAtPrice")} keyboardType="decimal-pad" />
            </View>
          </View>
          <Field label="Stock Qty" value={form.stock} onChange={field("stock")} keyboardType="numeric" />
        </View>

        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-100 dark:border-zinc-800 gap-4">
          <Text className="text-base font-bold text-zinc-900 dark:text-white">Images</Text>
          <Field label="Image URLs (one per line)" value={form.images} onChange={field("images")} multiline />
        </View>

        <View className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-100 dark:border-zinc-800 gap-4">
          <Text className="text-base font-bold text-zinc-900 dark:text-white">Flags</Text>
          {[
            { label: "Featured on home screen", key: "featured" as const },
            { label: "New Arrival", key: "isNew" as const },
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
            <Text className="text-white font-bold text-base">Save Changes</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
