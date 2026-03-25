import type { ReactNode } from "react";
import type { RoomSlug } from "../rooms";

export function GraphicRoomShell({
  slug,
  children,
}: {
  slug: RoomSlug;
  children: ReactNode;
}) {
  const c = slug.replace(/[^a-z-]/g, "");
  return (
    <div className={`graphic-room graphic-room--${c}`}>
      <div className="graphic-room__wash" aria-hidden />
      <div className="graphic-room__content">{children}</div>
    </div>
  );
}
