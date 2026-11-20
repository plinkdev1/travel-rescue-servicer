import React, { useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { api, type Id } from "../../../lib/api";
import { errorMessage } from "../../../lib/errors";
import { useT } from "../../../lib/i18n";
import { useTheme } from "../../../lib/theme";
import { Notice } from "../../../components/forms";
import { PageHeader } from "../../../components/PageHeader";
import { Body, Button, Card, Heading, Pill } from "../../../components/ui";
import { formatMoney, JOB_TYPE_LABEL, OUTCOMES, OUTCOME_LABEL, OUTCOME_HINT, STATUS_LABEL, type Outcome } from "../../../lib/format";

/**
 * One returned kit to inspect and service. Whoever starts a job is the one who
 * completes it and is paid for it — once.
 */
export default function Job() {
  const t = useTheme();
  const { t: tr } = useT();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const jobId = id as Id<"serviceJobs">;
  const job = useQuery(api.servicer.getJob, { jobId });
  const start = useMutation(api.servicer.startJob);
  const complete = useMutation(api.servicer.completeJob);

  const [pass, setPass] = useState(true);
  const [outcome, setOutcome] = useState<Outcome>("laundered_returned");
  const [notes, setNotes] = useState("");
  const [done, setDone] = useState<Outcome | null>(null);
  const [busy, setBusy] = useState<"start" | "complete" | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (job === undefined) return <View style={{ flex: 1, backgroundColor: t.colors.surface.lavender }} />;

  /** One tap at a time, and a sentence when the backend refuses. */
  const run = async (key: "start" | "complete", action: () => Promise<void>) => {
    if (busy !== null) return;
    setBusy(key);
    setError(null);
    try {
      await action();
    } catch (cause) {
      setError(errorMessage(tr, cause));
    } finally {
      setBusy(null);
    }
  };
  const onStart = () => run("start", async () => void (await start({ jobId })));
  const onComplete = () =>
    run("complete", async () => {
      await complete({ jobId, qualityPassed: pass, outcome, notes: notes.trim() || undefined });
      setDone(outcome);
    });
  // A kit that fails the check cannot go back into circulation.
  const outcomes = OUTCOMES.filter((o) => pass || o !== "laundered_returned");

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <PageHeader title="Service job" fallback="/queue" />

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 16 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={{ gap: 8 }}>
          <Pill label={STATUS_LABEL[job.status] ?? job.status} bg={t.colors.surface.lavender} color={t.colors.accent.plum} />
          <Heading level={1}>{job.tierName} kit</Heading>
          <Body size="bodyLg">{[job.qrCode, JOB_TYPE_LABEL[job.type] ?? job.type].filter(Boolean).join(" · ")}</Body>
        </View>

        <Card style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Ionicons name="cash-outline" size={20} color={t.colors.accent.plum} />
          <Body size="bodySm" style={{ flex: 1 }}>Servicer fee is a share of the order rental ({formatMoney(job.rentalMinor, job.currency)}).</Body>
        </Card>

        {error ? <Notice tone="error">{error}</Notice> : null}

        {job.status === "requested" ? (
          <Button label="Start inspection" icon="construct-outline" onPress={onStart} loading={busy === "start"} />
        ) : null}

        {job.status === "in_progress" ? (
          <>
            <Card style={{ gap: 12 }}>
              <Pressable
                onPress={() => {
                  // Failing the check rules out "back into circulation".
                  if (pass && outcome === "laundered_returned") setOutcome("recycled");
                  setPass(!pass);
                }}
                accessibilityRole="checkbox"
                accessibilityLabel="Passes quality check"
                aria-checked={pass}
                style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
              >
                <Ionicons name={pass ? "checkbox" : "square-outline"} size={24} color={pass ? t.colors.success.text : t.colors.text.secondary} />
                <View style={{ flex: 1 }}>
                  <Body size="bodyLg" color={t.colors.text.ink} weight="700">Passes quality check</Body>
                  <Body size="bodySm">Hygiene + condition meet the standard.</Body>
                </View>
              </Pressable>
            </Card>

            <View style={{ gap: 8 }}>
              <Heading level={3}>Outcome</Heading>
              {outcomes.map((o) => (
                <Pressable key={o} onPress={() => setOutcome(o)} accessibilityRole="radio" accessibilityLabel={OUTCOME_LABEL[o]} aria-checked={outcome === o}>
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

            <TextInput value={notes} onChangeText={setNotes} placeholder="Inspection notes (optional)" accessibilityLabel="Inspection notes" maxLength={1000} placeholderTextColor={t.colors.text.secondary} multiline style={{ minHeight: 80, borderRadius: 14, padding: 14, backgroundColor: t.colors.surface.muted, color: t.colors.text.ink, textAlignVertical: "top" }} />
            <Button label="Complete & pay out" icon="checkmark-circle" onPress={onComplete} loading={busy === "complete"} />
          </>
        ) : null}

        {job.status === "completed" ? (
          <Card style={{ alignItems: "center", gap: 8, paddingVertical: 24 }}>
            <Ionicons name="checkmark-done-circle" size={44} color={t.colors.success.text} />
            <Heading level={3}>Serviced</Heading>
            {job.outcome ? <Body>{OUTCOME_LABEL[job.outcome]}</Body> : null}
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
            <Body style={{ textAlign: "center" }}>{OUTCOME_LABEL[done]} — your servicer fee was added to your earnings.</Body>
            <Button label="Back to queue" onPress={() => router.replace("/queue")} style={{ alignSelf: "stretch" }} />
          </Card>
        </View>
      ) : null}
    </View>
  );
}
