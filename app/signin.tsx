import React, { useState } from "react";
import { ScrollView, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useMutation } from "convex/react";
import { api } from "../lib/api";
import { useTheme, useBrand } from "../lib/theme";
import { Body, Button, Heading } from "../components/ui";
import { useAppStore } from "../store/appStore";

/**
 * Servicer sign-in. One-tap demo servicer always works keyless; provider email
 * signs in an existing account (no self-signup). Issues a real session (auth.ts).
 */
export default function SignIn() {
  const t = useTheme();
  const router = useRouter();
  const brand = useBrand();
  const insets = useSafeAreaInsets();
  const signIn = useAppStore((s) => s.signIn);
  const signInDemo = useMutation(api.auth.signInDemo);
  const signInStaff = useMutation(api.auth.signInStaff);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const goDemo = async () => {
    setBusy(true);
    try {
      const out = await signInDemo({ role: "servicer" });
      signIn(out.token);
      router.replace("/queue");
    } finally {
      setBusy(false);
    }
  };
  const goEmail = async () => {
    if (!email.includes("@")) return;
    setBusy(true);
    setError(null);
    try {
      const out = await signInStaff({ email: email.trim() });
      signIn(out.token);
      router.replace("/queue");
    } catch {
      setError("No provider account for that email — ask your administrator.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <ScrollView contentContainerStyle={{ padding: 28, paddingTop: insets.top + 64, gap: 16 }}>
        <View style={{ alignItems: "center", gap: 12, marginBottom: 8 }}>
          <View style={{ width: 64, height: 64, borderRadius: 999, backgroundColor: t.colors.accent.plum, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="sparkles" size={28} color="#FFFFFF" />
          </View>
          <Heading level={2}>{brand} servicer</Heading>
        </View>
        <Heading level={1}>Sign in to service</Heading>
        <Body size="bodyLg">Inspect returned kits, set the quality outcome and track your earnings.</Body>

        <Button label="Continue as demo servicer" icon="flash" onPress={goDemo} disabled={busy} style={{ marginTop: 8 }} />

        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginVertical: 4 }}>
          <View style={{ flex: 1, height: 1, backgroundColor: t.colors.surface.muted }} />
          <Body size="bodySm">or provider email</Body>
          <View style={{ flex: 1, height: 1, backgroundColor: t.colors.surface.muted }} />
        </View>

        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="demo.servicer@travelrescue.app"
          autoCapitalize="none"
          keyboardType="email-address"
          placeholderTextColor={t.colors.text.secondary}
          style={{ height: 54, borderRadius: t.radii.tile, paddingHorizontal: 18, backgroundColor: t.colors.surface.muted, color: t.colors.text.ink, fontSize: 16 }}
        />
        {error ? <Body size="bodySm" color="#9A2C2C">{error}</Body> : null}
        <Button label="Continue with email" icon="mail-outline" variant="secondary" onPress={goEmail} disabled={busy} />

        <Body size="caption" style={{ marginTop: 4 }}>
          Accounts are provisioned by your administrator — no self-signup. Demo servicer: demo.servicer@travelrescue.app.
        </Body>
      </ScrollView>
    </View>
  );
}
