import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import { api, type Id } from "../../lib/api";
import { errorMessage } from "../../lib/errors";
import { useT } from "../../lib/i18n";
import { useTheme } from "../../lib/theme";
import { LoadingBlock } from "../../components/Gate";
import { Header } from "../../components/Header";
import { Notice } from "../../components/forms";
import { Body, Button, Card, Heading, Pill } from "../../components/ui";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

function Section({ icon, title, count, children }: { icon: IconName; title: string; count: number; children: React.ReactNode }) {
  const t = useTheme();
  if (count === 0) return null;
  return (
    <View style={{ gap: 10, marginTop: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Ionicons name={icon} size={18} color={t.colors.accent.plum} />
        <Heading level={2} style={{ flex: 1 }}>{title}</Heading>
        <Pill label={String(count)} bg={t.colors.surface.lavender} color={t.colors.brand.primary} />
      </View>
      {children}
    </View>
  );
}

/**
 * Quality control. Sealed returns are opened only at a trusted QC hub, by the
 * inspector who works there, and then passed (the deposit is released) or
 * failed (damage or loss goes to the back office). Which hub the signed-in
 * person works at, and what may be done there, comes from the backend.
 */
export default function QC() {
  const t = useTheme();
  const { t: tr } = useT();
  const ctx = useQuery(api.fulfilment.nodeContext, {});
  const work = useQuery(api.fulfilment.nodeWork, {});
  const qcOpen = useMutation(api.fulfilment.qcOpen);
  const qcComplete = useMutation(api.fulfilment.qcComplete);
  const [busy, setBusy] = useState<Id<"reservations"> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: "success" | "info"; text: string } | null>(null);

  const node = ctx?.node ?? null;
  const caps = ctx?.can ?? null;

  /** One tap at a time, and a sentence when the backend refuses. */
  const run = async (reservationId: Id<"reservations">, action: () => Promise<unknown>, done: { tone: "success" | "info"; text: string }) => {
    if (busy !== null) return;
    setBusy(reservationId);
    setError(null);
    setNotice(null);
    try {
      await action();
      setNotice(done);
    } catch (cause) {
      setError(errorMessage(tr, cause));
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <Header active="qc" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
        <Heading level={1} style={{ marginBottom: 4 }}>Quality control</Heading>
        <Body style={{ marginBottom: 16 }}>Open sealed returns and decide pass or fail.</Body>

        {ctx === undefined || work === undefined ? (
          <LoadingBlock />
        ) : !node || !caps ? (
          <Card style={{ alignItems: "center", paddingVertical: 40, gap: 8 }}>
            <Ionicons name="business-outline" size={40} color={t.colors.text.secondary} />
            <Heading level={3}>No hub assigned</Heading>
            <Body style={{ textAlign: "center" }}>Ask your operator to assign you to a trusted QC hub.</Body>
          </Card>
        ) : !caps.qc ? (
          <Card style={{ gap: 8, backgroundColor: t.colors.surface.muted }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Ionicons name="lock-closed" size={18} color="#9A2C2C" />
              <Heading level={3} style={{ flex: 1 }}>{node.name}</Heading>
            </View>
            <Body size="bodySm" color="#9A2C2C" weight="700">This location isn&apos;t a trusted QC hub — sealed kits are never opened here.</Body>
          </Card>
        ) : (
          <>
            <Card style={{ gap: 8, backgroundColor: t.colors.surface.lavender }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <Heading level={2} style={{ flex: 1 }} numberOfLines={2}>{node.name}</Heading>
                <Pill style={{ alignSelf: "center" }} label="Trusted QC hub" icon="shield-checkmark" bg={t.colors.success.pillBg} color={t.colors.success.pillText} />
              </View>
              <Body size="bodySm" weight="700" color={t.colors.success.text}>Kits are opened and inspected here. Photograph any damage before failing a kit.</Body>
            </Card>

            {error ? <Notice tone="error" style={{ marginTop: 12 }}>{error}</Notice> : null}
            {notice ? <Notice tone={notice.tone} style={{ marginTop: 12 }}>{notice.text}</Notice> : null}

            <Section icon="lock-open-outline" title="To open" count={work.toQc.length}>
              {work.toQc.map((j) => (
                <Card key={j.reservationId} style={{ gap: 10 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <Heading level={3} style={{ flex: 1 }} numberOfLines={1}>{j.tierName} · {j.customerName}</Heading>
                    {j.hasReturnSeal ? <Pill label="Sealed" icon="ribbon-outline" bg={t.colors.surface.muted} /> : null}
                  </View>
                  <Body size="bodySm">Sealed return received. Open it and inspect the contents.</Body>
                  <Button
                    label="Open at QC"
                    icon="lock-open-outline"
                    loading={busy === j.reservationId}
                    disabled={busy !== null && busy !== j.reservationId}
                    onPress={() => run(j.reservationId, () => qcOpen({ reservationId: j.reservationId, qcNodeId: node._id }), { tone: "success", text: tr("wk_qcOpened") })}
                  />
                </Card>
              ))}
            </Section>

            <Section icon="checkmark-done-outline" title="Decision" count={work.inQc.length}>
              {work.inQc.map((j) => (
                <Card key={j.reservationId} style={{ gap: 10 }}>
                  <Heading level={3} numberOfLines={1}>{j.tierName} · {j.customerName}</Heading>
                  <Body size="bodySm">Inspected — pass to release the deposit, or fail for damage or loss.</Body>
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    <Button
                      label="Pass · release"
                      icon="checkmark-circle"
                      loading={busy === j.reservationId}
                      disabled={busy !== null && busy !== j.reservationId}
                      onPress={() => run(j.reservationId, () => qcComplete({ reservationId: j.reservationId, passed: true }), { tone: "success", text: tr("wk_qcPassed") })}
                      style={{ flex: 1 }}
                    />
                    <Button
                      label="Fail"
                      variant="danger"
                      disabled={busy !== null}
                      onPress={() => run(j.reservationId, () => qcComplete({ reservationId: j.reservationId, passed: false }), { tone: "info", text: tr("wk_qcFailed") })}
                      style={{ flex: 1 }}
                    />
                  </View>
                </Card>
              ))}
            </Section>

            {work.toQc.length + work.inQc.length === 0 ? (
              <Card style={{ alignItems: "center", paddingVertical: 40, gap: 8, marginTop: 12 }}>
                <Ionicons name="checkmark-done" size={40} color={t.colors.success.text} />
                <Heading level={3}>All clear</Heading>
                <Body>No kits awaiting QC.</Body>
              </Card>
            ) : null}
          </>
        )}
      </ScrollView>
    </View>
  );
}
