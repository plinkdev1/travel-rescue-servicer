/**
 * What makes this the servicer app.
 *
 * The three provider apps (partner, driver, servicer) share one sign-in layer
 * and several screens — the same files, copied (see README, "Shared with the
 * other provider apps"). Everything that differs between the apps is in this
 * file, so the shared files never need editing per app.
 */
import type React from "react";
import type { Ionicons } from "@expo/vector-icons";
import type { Href } from "expo-router";
import { api } from "./api";

type IconName = React.ComponentProps<typeof Ionicons>["name"];
type DemoRole = "agent" | "host" | "spot_owner" | "driver" | "servicer";

export const APP = {
  /** This app, as the backend names it. E-mailed links come back to its address. */
  key: "servicer" as const,
  /** The e-mail sign-in functions whose links land on this app. */
  auth: api.auth.servicer,
  /** Shown in the brand mark. */
  icon: "sparkles" as IconName,
  /** Which brand colour the header wears. */
  tone: "accent" as "primary" | "accent",
  /** The permission this app's work needs. An account without it has nothing to do here. */
  permission: "servicing:manage",
  /** Demo accounts the sign-in screen offers, where the deployment allows the demo. */
  demos: [{ role: "servicer", icon: "flash-outline" }] as { role: DemoRole; icon: IconName }[],
  /** The tabs in the header, in order. */
  nav: [
    { key: "queue", route: "/queue", icon: "list", label: "Service queue" },
    { key: "qc", route: "/qc", icon: "shield-checkmark-outline", label: "Quality control" },
    { key: "earnings", route: "/earnings", icon: "wallet-outline", label: "Earnings" },
    { key: "settings", route: "/settings", icon: "person-outline", label: "Profile and settings" },
  ] as { key: string; route: Href; icon: IconName; label: string }[],
  /** Whether people here travel to an address (and so choose a navigation app). */
  navigates: false,
  /** Whether this app has the "rent to a walk-in" tool for people who run a rescue point. */
  walkIn: false,
};

/** Where this person's work starts: the kits waiting to be serviced. */
export function homeFor(_me: { roles: readonly string[] }): Href {
  return "/queue";
}

/** The screen a notification opens, from the data it carries (null: it opens nothing). */
export function notificationTarget(data: Record<string, unknown>): Href | null {
  return typeof data.serviceJobId === "string" ? (`/job/${data.serviceJobId}` as Href) : null;
}
