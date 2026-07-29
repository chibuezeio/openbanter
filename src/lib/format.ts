const AVATAR_PALETTE = [
  "#1E8F45",
  "#1A5FD4",
  "#B23A22",
  "#7A4FC4",
  "#D9A82E",
  "#1F7038",
];

/** Stable colour per username, so the same person looks the same everywhere. */
export function avatarColor(username: string) {
  let hash = 0;
  for (let i = 0; i < username.length; i += 1) {
    hash = (hash << 5) - hash + username.charCodeAt(i);
    hash |= 0;
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

/** Compact broadcast-style stamp: "just now", "12m", "3h", "2d". */
export function timeAgo(iso: string | number | Date) {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return "—";
  const minutes = Math.floor((Date.now() - then) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}
