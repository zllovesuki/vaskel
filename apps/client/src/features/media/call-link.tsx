import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { MediaRoomRef } from "@vaskel/contracts/media";
import { resourceLocation } from "@/client/routes/resource-location";
import { useMediaStage } from "./context";

export function CallLink({
  room,
  ...props
}: {
  room: MediaRoomRef;
  className: string;
  children: ReactNode;
  "aria-label"?: string;
}) {
  const { reveal } = useMediaStage();
  return (
    <Link
      {...props}
      {...resourceLocation(room.owner, room.channelId)}
      search={{}}
      onClick={(event) => {
        if (
          !event.metaKey &&
          !event.ctrlKey &&
          !event.altKey &&
          !event.shiftKey
        )
          reveal.current?.();
      }}
    />
  );
}
