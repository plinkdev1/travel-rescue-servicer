import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMutation } from "convex/react";
import { api } from "../lib/api";
import { useTheme } from "../lib/theme";
import { Header } from "../components/Header";
import { Body, Card, Heading } from "../components/ui";
import { useAppStore } from "../store/appStore";
import { useT, locales } from "../lib/i18n";

export default function Settings() {
  const t = useTheme();
  const router = useRouter();
  const { setOnboardingComplete, locale, setLocale } = useAppStore();
  const sessionToken = useAppStore((s) => s.sessionToken);
  const storeSignOut = useAppStore((s) => s.signOut);
  const serverSignOut = useMutation(api.auth.signOut);
  const { t: tr } = useT();
  const doSignOut = async () => {
    if (sessionToken) {
      try {
        await serverSignOut({ token: sessionToken });
      } catch {
        /* clear locally regardless */
      }
    }
    storeSignOut();
    router.replace("/signin");
  };
  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <Header active="settings" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 18 }}>
        <Heading level={1}>{tr("settings")}</Heading>
        <View>
          <Heading level={3} style={{ marginBottom: 8 }}>
            {tr("language")} <Body size="bodySm">· {locales.length}</Body>
          </Heading>
          <Card style={{ paddingVertical: 4 }}>
            {locales.map((l, i) => (
              <View key={l.code}>
                {i > 0 ? <View style={{ height: 1, backgroundColor: t.colors.surface.muted }} /> : null}
                <Pressable onPress={() => setLocale(l.code)} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 13 }}>
                  <Body size="bodyLg" color={t.colors.text.ink} weight="600" style={{ flex: 1 }}>
                    {l.name} <Body size="bodySm">· {l.english}</Body>
                  </Body>
                  <Ionicons name={locale === l.code ? "radio-button-on" : "radio-button-off"} size={22} color={locale === l.code ? t.colors.brand.cta : t.colors.text.secondary} />
                </Pressable>
              </View>
            ))}
          </Card>
        </View>
        <Card>
          <Pressable onPress={() => { setOnboardingComplete(false); router.replace("/onboarding"); }} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14 }}>
            <Ionicons name="refresh-outline" size={22} color={t.colors.text.ink} />
            <Body size="bodyLg" color={t.colors.text.ink} weight="600" style={{ flex: 1 }}>{tr("replayOnboarding")}</Body>
            <Ionicons name="chevron-forward" size={18} color={t.colors.text.secondary} />
          </Pressable>
          <View style={{ height: 1, backgroundColor: t.colors.surface.muted }} />
          <Pressable onPress={doSignOut} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14 }}>
            <Ionicons name="log-out-outline" size={22} color={t.colors.brand.cta} />
            <Body size="bodyLg" color={t.colors.brand.cta} weight="700" style={{ flex: 1 }}>{tr("signOut")}</Body>
          </Pressable>
        </Card>
        <Body size="caption" style={{ textAlign: "center" }}>Travel Rescue Servicer · v0.4.0</Body>
      </ScrollView>
    </View>
  );
}
