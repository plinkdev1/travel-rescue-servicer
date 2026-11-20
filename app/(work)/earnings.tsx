import React from "react";
import { ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import { api } from "../../lib/api";
import { useTheme } from "../../lib/theme";
import { useT } from "../../lib/i18n";
import { LoadingBlock } from "../../components/Gate";
import { Header } from "../../components/Header";
import { Body, Card, Heading } from "../../components/ui";
import { formatMoney } from "../../lib/format";

const ROLE_LABEL: Record<string, string> = {
  handler: "Handover", returner: "Return intake", delivery: "Delivery leg",
  pickup: "Pickup leg", storage: "Storage (per day)", servicer: "Service job",
};

export default function Earnings() {
  const t = useTheme();
  const { t: tr } = useT();
  // Both are the signed-in servicer's own figures: the backend reads them for the session.
  const e = useQuery(api.servicer.earnings, {});
  const rates = useQuery(api.payouts.ratePreview, { sampleRentalMinor: 5000 });
  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <Header active="earnings" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <Heading level={1} style={{ marginBottom: 16 }}>{tr("earnings")}</Heading>
        {!e ? (
          <LoadingBlock />
        ) : (
          <View style={{ gap: 14 }}>
            <Card style={{ backgroundColor: t.colors.accent.plum, gap: 4 }}>
              <Body size="bodySm" color={t.colors.accent.plumOnLavTile}>Total earned</Body>
              <Heading level={0} color="#FFFFFF">{e.byCurrency.length ? formatMoney(e.byCurrency[0].amountMinor, e.byCurrency[0].currency) : formatMoney(0, "EUR")}</Heading>
              {e.byCurrency.length > 1 ? <Body color={t.colors.accent.plumOnLavTile}>{e.byCurrency.slice(1).map((c) => formatMoney(c.amountMinor, c.currency)).join(" · ")}</Body> : null}
            </Card>
            <Card style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Ionicons name="sparkles-outline" size={24} color={t.colors.accent.plum} />
              <View style={{ flex: 1 }}>
                <Heading level={2}>{e.jobsPaid}</Heading>
                <Body size="bodySm">Jobs serviced &amp; paid</Body>
              </View>
            </Card>
            {rates && rates.rates.length > 0 ? (
              <Card style={{ gap: 8 }}>
                <Heading level={3}>What you earn</Heading>
                <Body size="bodySm" color={t.colors.text.secondary}>
                  Your per-capability rates (example on a {formatMoney(rates.sampleRentalMinor, rates.currency)} rental).
                </Body>
                {rates.rates.map((r) => (
                  <View key={r.role} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <View style={{ flex: 1 }}>
                      <Body color={t.colors.text.ink} weight="600">{ROLE_LABEL[r.role] ?? r.role}</Body>
                      <Body size="caption" color={t.colors.text.secondary}>
                        {r.basis} · {r.rule.kind === "bps" ? `${(r.rule.value / 100).toFixed(1)}%` : formatMoney(r.rule.value, rates.currency)}
                      </Body>
                    </View>
                    <Body color={t.colors.text.ink} weight="800">{formatMoney(r.exampleMinor, rates.currency)}</Body>
                  </View>
                ))}
              </Card>
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
