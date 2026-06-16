import React, { useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../lib/api";
import { useTheme } from "../../lib/theme";
import { useMe } from "../../lib/session";
import { Body, Button, Card, Heading, IconButton, Pill } from "../../components/ui";
import { formatMoney, OUTCOMES, OUTCOME_LABEL, OUTCOME_HINT, STATUS_LABEL, type Outcome } from "../../lib/format";

export default function Job() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const job = useQuery(api.servicer.getJob, { jobId: id });
  const servicer = useMe();
  const start = useMutation(api.servicer.startJob);
  const complete = useMutation(api.servicer.completeJob);

  const [pass, setPass] = useState(true);
  const [outcome, setOutcome] = useState<Outcome>("laundered_returned");
  const [notes, setNotes] = useState("");
  const [done, setDone] = useState<string | null>(null);

  if (job === undefined) return <View style={{ flex: 1, backgroundColor: t.colors.surface.lavender }} />;
  const servicerId = servicer?._id;

  const onStart = () => servicerId && start({ actorServicerId: servicerId, jobId: id });
  const onComplete = async () => {
    if (!servicerId) return;
    await complete({ actorServicerId: servicerId, jobId: id, qualityPassed: pass, outcome, notes: notes || undefined });
    setDone(outcome);
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 16, paddingBottom: 10, flexDirection: "row", alignItems: "center", gap: 12 }}>
        <IconButton icon="arrow-back" onPress={() => router.back()} border={t.colors.surface.muted} />
        <Heading level={2}>Service job</Heading>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 16 }} showsVerticalScrollIndicator={false}>
        <View style={{ gap: 8 }}>
          <Pill label={STATUS_LABEL[job.status] ?? job.status} bg={t.colors.surface.lavender} color={t.colors.accent.plum} />
          <Heading level={1}>{job.tierName} kit</Heading>
          <Body size="bodyLg">{job.qrCode} · {job.type}</Body>
        </View>

        <Card style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Ionicons name="cash-outline" size={20} color={t.colors.accent.plum} />
          <Body size="bodySm" style={{ flex: 1 }}>Servicer fee is a share of the order rental ({formatMoney(job.rentalMinor, job.currency)}).</Body>
        </Card>

        {job.status === "requested" ? (
          <Button label="Start inspection" icon="construct-outline" onPress={onStart} disabled={!servicerId} />
        ) : null}

        {job.status === "in_progress" ? (
          <>
            <Card style={{ gap: 12 }}>
              <Pressable onPress={() => setPass(!pass)} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <Ionicons name={pass ? "checkbox" : "square-outline"} size={24} color={pass ? t.colors.success.text : t.colors.text.secondary} />
                <View style={{ flex: 1 }}>
                  <Body size="bodyLg" color={t.colors.text.ink} weight="700">Passes quality check</Body>
                  <Body size="bodySm">Hygiene + condition meet the standard.</Body>
                </View>
              </Pressable>
            </Card>

            <View style={{ gap: 8 }}>
              <Heading level={3}>Outcome</Heading>
              {OUTCOMES.map((o) => (
                <Pressable key={o} onPress={() => setOutcome(o)}>
                  <Card style={{ borderWidth: 2, borderColor: outcome === o ? t.colors.accent.plum : "transparent", flexDirection: "row", alignItems: "center", gap: 12 }}>
                    <Ionicons name={outcome === o ? "radio-button-on" : "radio-button-off"} size={22} color={outcome === o ? t.colors.accent.plum : t.colors.text.secondary} />
                    <View style={{ flex: 1 }}>
                      <Body size="bodyLg" color={t.colors.text.ink} weight="700">{OUTCOME_LABEL[o]}</Body>
                      <Body size="bodySm">{OUTCOME_HINT[o]}</Body>
                    </View>
                  </Card>
                </Pressable>
              ))}
            </View>

            <TextInput value={notes} onChangeText={setNotes} placeholder="Inspection notes (optional)" placeholderTextColor={t.colors.text.secondary} multiline style={{ minHeight: 80, borderRadius: 14, padding: 14, backgroundColor: t.colors.surface.muted, color: t.colors.text.ink, textAlignVertical: "top" }} />
            <Button label="Complete & pay out" icon="checkmark-circle" onPress={onComplete} disabled={!servicerId} />
          </>
        ) : null}

        {job.status === "completed" ? (
          <Card style={{ alignItems: "center", gap: 8, paddingVertical: 24 }}>
            <Ionicons name="checkmark-done-circle" size={44} color={t.colors.success.text} />
            <Heading level={3}>Serviced</Heading>
            <Body>{OUTCOME_LABEL[(job.outcome as Outcome) ?? "laundered_returned"]}</Body>
          </Card>
        ) : null}
      </ScrollView>

      {done ? (
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(22,22,26,0.6)", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <Card style={{ width: "100%", maxWidth: 340, alignItems: "center", gap: 12, paddingVertical: 28 }}>
            <View style={{ width: 72, height: 72, borderRadius: 999, backgroundColor: t.colors.success.pillBg, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name="checkmark" size={40} color={t.colors.success.pillText} />
            </View>
            <Heading level={2}>Job complete</Heading>
            <Body style={{ textAlign: "center" }}>{OUTCOME_LABEL[done as Outcome]} — your servicer fee was paid out.</Body>
            <Button label="Back to queue" onPress={() => router.replace("/queue")} style={{ alignSelf: "stretch" }} />
          </Card>
        </View>
      ) : null}
    </View>
  );
}
