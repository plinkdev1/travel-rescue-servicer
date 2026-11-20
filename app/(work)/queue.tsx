import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useQuery } from "convex/react";
import { api } from "../../lib/api";
import { useTheme } from "../../lib/theme";
import { useT } from "../../lib/i18n";
import { LoadingBlock } from "../../components/Gate";
import { Header } from "../../components/Header";
import { Body, Card, Heading, Pill } from "../../components/ui";
import { JOB_TYPE_LABEL, STATUS_LABEL } from "../../lib/format";

/**
 * The signed-in servicer's work: the jobs they have started, and jobs nobody
 * has taken yet. The backend decides the list from the session.
 */
export default function Queue() {
  const t = useTheme();
  const { t: tr } = useT();
  const router = useRouter();
  const jobs = useQuery(api.servicer.queue, {});

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <Header active="queue" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <Heading level={1} style={{ marginBottom: 4 }}>{tr("serviceQueue")}</Heading>
        <Body style={{ marginBottom: 16 }}>Returned kits awaiting inspection. Tap to service.</Body>
        {jobs === undefined ? (
          <LoadingBlock />
        ) : jobs.length === 0 ? (
          <Card style={{ alignItems: "center", paddingVertical: 40, gap: 8 }}>
            <Ionicons name="checkmark-done" size={40} color={t.colors.success.text} />
            <Heading level={3}>All caught up</Heading>
            <Body>No kits awaiting servicing.</Body>
          </Card>
        ) : (
          <View style={{ gap: 14 }}>
            {jobs.map((j) => (
              <Pressable key={j._id} onPress={() => router.push(`/job/${j._id}`)} accessibilityRole="link">
                <Card style={{ gap: 10 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Pill label={STATUS_LABEL[j.status] ?? j.status} bg={j.status === "in_progress" ? t.colors.surface.lavender : t.colors.surface.muted} color={j.status === "in_progress" ? t.colors.brand.primary : t.colors.text.secondary} />
                    {j.assignedToMe ? <Pill label="You" bg={t.colors.accent.plumOnLavTile} color={t.colors.accent.plum} /> : null}
                  </View>
                  <Heading level={3}>{j.tierName} kit</Heading>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Ionicons name="cube-outline" size={16} color={t.colors.text.secondary} />
                    <Body size="bodySm">{j.qrCode ?? "Kit"} · {JOB_TYPE_LABEL[j.type] ?? j.type}</Body>
                  </View>
                </Card>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
