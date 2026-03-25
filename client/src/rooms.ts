export const ROOM_SLUGS = [
  "noc",
  "server-room",
  "dev-office",
  "oncall",
  "bridge",
  "reliability-lab",
] as const;

export type RoomSlug = (typeof ROOM_SLUGS)[number];

export const ROOM_META: Record<
  RoomSlug,
  { title: string; subtitle: string }
> = {
  noc: {
    title: "Network Operations Center",
    subtitle: "Customer-impacting signals and the service health wall.",
  },
  "server-room": {
    title: "Server room",
    subtitle: "Physical hosts — USE hints and frayed runbook scraps.",
  },
  "dev-office": {
    title: "Developer office",
    subtitle: "Change management clues on the whiteboard.",
  },
  oncall: {
    title: "On-call desk",
    subtitle: "Paging, alert philosophy, and the binder nobody prints.",
  },
  bridge: {
    title: "Incident bridge",
    subtitle: "Executive pressure and customer narratives.",
  },
  "reliability-lab": {
    title: "Reliability lab",
    subtitle: "Posters on automation, error budgets — and the ops terminal.",
  },
};

export function roomIndex(slug: string): number {
  const i = ROOM_SLUGS.indexOf(slug as RoomSlug);
  return i === -1 ? 0 : i;
}

export function prevSlug(slug: string): RoomSlug {
  const i = roomIndex(slug);
  return ROOM_SLUGS[i <= 0 ? ROOM_SLUGS.length - 1 : i - 1];
}

export function nextSlug(slug: string): RoomSlug {
  const i = roomIndex(slug);
  return ROOM_SLUGS[i >= ROOM_SLUGS.length - 1 ? 0 : i + 1];
}
