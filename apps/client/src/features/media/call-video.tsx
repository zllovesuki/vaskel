import { ExpandableVideo, StageControls } from "@vaskel/ui/components/call";
import { useI18n } from "@/client/features/i18n/use-i18n";
import {
  CallErrorRow,
  EnableAudioButton,
  LeaveButton,
  PrimaryToggles,
} from "./controls";
import { MediaPlayback } from "./playback";

/** The tile is keyed by publication. A live device switch retains the viewer. */
export function CallVideo({
  label,
  stream,
  caption,
  size,
}: {
  label: string;
  stream: MediaStream;
  caption?: string;
  size?: "main" | "tile" | "screen";
}) {
  const { t } = useI18n();
  return (
    <ExpandableVideo
      title={label}
      expandLabel={t("media.expandVideo", { label })}
      closeLabel={t("common.close")}
      size={size}
      caption={caption}
      controls={
        <>
          <CallErrorRow />
          <StageControls>
            <PrimaryToggles />
            <LeaveButton />
            <EnableAudioButton />
          </StageControls>
        </>
      }
    >
      <MediaPlayback stream={stream} label={label} fit />
    </ExpandableVideo>
  );
}
