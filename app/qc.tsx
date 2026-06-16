import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import { api } from "../lib/api";
import { useTheme } from "../lib/theme";
import { useMe } from "../lib/session";
import { Header } from "../components/Header";
import { Body, Button, Card, Heading, Pill } from "../components/ui";

/**
 * QC inspector console (Revision v2). The servicer is the trusted-hub QC role:
 * they OPEN sealed returns (only allowed at a `trusted` qc_hub) and pass/fail
 * them — releasing the deposit on a pass, flagging damage/loss on a fail. Work +
 * trust rules come from the canonical backend (`fulfilment.nodeWork` / `qcOpen`
 * / `qcComplete`); a non-QC node sees nothing to open.
 */
function Section({ icon, title, count, children }: { icon: React.ComponentProps<typeof Ionicons>["name"]; title: string; count: number; children: React.ReactNode }) {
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

export default function QC() {
  const t = useTheme();
  const inspector = useMe();
  const ctx = useQuery(api.fulfilment.nodeContext, inspector ? { agentId: inspector._id } : "skip");
  const work = useQuery(api.fulfilment.nodeWork, inspector ? { agentId: inspector._id } : "skip");
  const qcOpen = useMutation(api.fulfilment.qcOpen);
  const qcComplete = useMutation(api.fulfilment.qcComplete);
  const [error, setError] = useState<string | null>(null);

  const node = ctx?.node ?? null;
  const can = ctx?.can ?? null;
  const id = inspector?._id;
  const run = async (fn: () => Promise<unknown>) => {
    setError(null);
    try { await fn(); } catch (e: any) { setError(e?.data?.message ?? e?.message ?? "Action blocked."); }
  };
  const loading = inspector === undefined || ctx === undefined || work === undefined;

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <Header active="qc" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
        <Heading level={1} style={{ marginBottom: 4 }}>Quality control</Heading>
        <Body style={{ marginBottom: 16 }}>Open sealed returns and decide pass / fail.</Body>

        {loading ? (
          <Body>Loading…</Body>
        ) : !node || !can ? (
          <Card style={{ alignItems: "center", paddingVertical: 40, gap: 8 }}>
            <Ionicons name="business-outline" size={40} color={t.colors.text.secondary} />
            <Heading level={3}>No hub assigned</Heading>
            <Body style={{ textAlign: "center" }}>Ask your operator to assign you to a trusted QC hub.</Body>
          </Card>
        ) : !can.qc ? (
          <Card style={{ gap: 8, backgroundColor: t.colors.surface.muted }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Ionicons name="lock-closed" size={18} color="#9A2C2C" />
              <Heading level={3} style={{ flex: 1 }}>{node.name}</Heading>
            </View>
            <Body size="bodySm" color="#9A2C2C" weight="700">This node isn&apos;t a trusted QC hub — opening sealed kits here isn&apos;t permitted.</Body>
          </Card>
        ) : (
          <>
            <Card style={{ gap: 8, backgroundColor: t.colors.surface.lavender }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <Heading level={2} style={{ flex: 1 }} numberOfLines={1}>{node.name}</Heading>
                <Pill label="Trusted QC hub" icon="shield-checkmark" bg={t.colors.success.pillBg} color={t.colors.success.pillText} />
              </View>
              <Body size="bodySm" weight="700" color={t.colors.success.text}>You may open + inspect kits here. Photograph any damage before failing.</Body>
            </Card>

            {error ? (
              <Card style={{ marginTop: 12, flexDirection: "row", gap: 8, alignItems: "center", backgroundColor: "#FBE2E0" }}>
                <Ionicons name="alert-circle" size={18} color="#9A2C2C" />
                <Body size="bodySm" weight="700" color="#9A2C2C" style={{ flex: 1 }}>{error}</Body>
              </Card>
            ) : null}

            <Section icon="lock-open-outline" title="To open" count={work.toQc.length}>
              {work.toQc.map((j: any) => (
                <Card key={j.reservationId} style={{ gap: 10 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <Heading level={3} style={{ flex: 1 }} numberOfLines={1}>{j.tierName} · {j.customerName}</Heading>
                    {j.returnSeal ? <Pill label={j.returnSeal} icon="ribbon-outline" bg={t.colors.surface.muted} /> : null}
                  </View>
                  <Body size="bodySm">Sealed return received. Open at QC and inspect the contents.</Body>
                  <Button label="Open at QC" icon="lock-open-outline" onPress={() => run(() => qcOpen({ actorUserId: id!, reservationId: j.reservationId, qcNodeId: node._id }))} />
                </Card>
              ))}
            </Section>

            <Section icon="checkmark-done-outline" title="Decision" count={work.inQc.length}>
              {work.inQc.map((j: any) => (
                <Card key={j.reservationId} style={{ gap: 10 }}>
                  <Heading level={3} numberOfLines={1}>{j.tierName} · {j.customerName}</Heading>
                  <Body size="bodySm">Inspected — release the deposit on a pass, or flag damage / loss.</Body>
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    <Button label="Pass · release" icon="checkmark-circle" onPress={() => run(() => qcComplete({ actorUserId: id!, reservationId: j.reservationId, passed: true }))} style={{ flex: 1 }} />
                    <Button label="Fail" variant="danger" onPress={() => run(() => qcComplete({ actorUserId: id!, reservationId: j.reservationId, passed: false }))} style={{ flex: 1 }} />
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
