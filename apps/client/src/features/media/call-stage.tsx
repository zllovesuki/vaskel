import { useEffect, useRef } from "react";
import { useAccess } from "@/client/features/cache/access/context";
import { useI18n } from "@/client/features/i18n/use-i18n";
import {
  ParticipantList,
  PipToggle,
  ScreenChip,
  ScreenChips,
  Stage,
  StageBody,
  StageControls,
  StageHeader,
  StageScreen,
} from "@vaskel/ui/components/call";
import { RoomBlockNotice } from "@/client/features/blocking/room-block-notice";
import { useMedia, useMediaStage } from "./context";
import {
  CallErrorRow,
  DeafenToggle,
  DevicesMenu,
  EnableAudioButton,
  LeaveButton,
  PrimaryToggles,
} from "./controls";
import { useCallDuration, useParticipantNames } from "./call-hooks";
import { CallVideo } from "./call-video";
import { CallParticipant } from "./call-participant";

/**
 * The call fills the room pane while the viewer is in its room. It mounts as
 * soon as a join starts, so the joining, failed and reconnecting phases show
 * here rather than in the background controls; the snapshot arrives once the
 * join is accepted.
 */
export function CallStage({
  title,
  context,
  canModerate = false,
}: {
  title: string;
  /** A voice room shows its circle. A DM already has a call summary. */
  context?: string;
  canModerate?: boolean;
}) {
  const { t, formatNumber } = useI18n();
  const { controller, state } = useMedia();
  const { ref: stageRef } = useMediaStage();
  const { canUseNetwork } = useAccess();
  const session = state.session;
  const snapshot = session?.snapshot ?? null;
  const names = useParticipantNames(snapshot);
  const duration = useCallDuration(context ? state.joinedAt : null);
  const participants = snapshot?.participants ?? [];
  const joined = state.phase === "active" || state.phase === "reconnecting";
  const screens = participants
    .filter(
      (p) =>
        p.id !== session?.participantId &&
        !state.hiddenUserIds.includes(p.userId),
    )
    .flatMap((p) =>
      p.publications
        .filter((pub) => pub.source === "screen_video")
        .map((pub) => ({
          ...pub,
          name: names.get(p.userId) ?? t("media.member"),
        })),
    );
  // Only auto-open a new share. Don't reopen a dismissed one or take over
  // with another existing share when the selected one stops.
  const knownScreens = useRef<string[]>([]);
  useEffect(() => {
    const added = screens.find(
      (screen) => !knownScreens.current.includes(screen.id),
    );
    knownScreens.current = screens.map((screen) => screen.id);
    if (added && !session?.selectedScreen) controller.selectScreen(added.id);
  }, [screens, session?.selectedScreen, controller]);
  const selected = session?.remote.find(
    (item) => item.publication.id === session?.selectedScreen,
  );
  const localScreen = session?.local.find(
    (item) => item.source === "screen_video",
  );
  const localCamera = session?.local.find((item) => item.source === "camera");
  const cameras = participants.flatMap((participant) => {
    const camera = session?.remote.find(
      ({ publication }) =>
        publication.participantId === participant.id &&
        publication.source === "camera",
    );
    return camera
      ? [
          {
            ...camera,
            name: names.get(participant.userId) ?? t("media.member"),
          },
        ]
      : [];
  });
  const primary = !selected && !localScreen && cameras.length <= 1;
  const self = participants.find((p) => p.id === session?.participantId);
  const sharer = screens.find((s) => s.id === session?.selectedScreen);
  const count = participants.length;
  return (
    <Stage ref={stageRef}>
      {context && (
        <StageHeader
          phase={state.phase}
          title={title}
          context={context}
          status={
            state.phase === "joining"
              ? t("media.joining")
              : state.phase === "error"
                ? t("media.callDisconnected")
                : t("media.participantCount", { count: formatNumber(count) })
          }
          duration={duration || undefined}
        />
      )}
      {snapshot && <RoomBlockNotice snapshot={snapshot} active />}
      <StageBody>
        {(screens.length > 0 || localScreen) && (
          <ScreenChips
            label={t("media.screens")}
            note={localScreen ? t("media.youreSharing") : undefined}
          >
            {screens.map((screen) => (
              <ScreenChip
                key={screen.id}
                selected={session?.selectedScreen === screen.id}
                disabled={!canUseNetwork}
                onClick={() =>
                  controller.selectScreen(
                    session?.selectedScreen === screen.id ? null : screen.id,
                  )
                }
              >
                {screen.id === sharer?.id
                  ? screen.name
                  : t("media.viewScreen", { name: screen.name })}
              </ScreenChip>
            ))}
            {sharer && (
              <PipToggle
                label={t("media.pictureInPicture")}
                description={t("media.keepScreenHint")}
                aria-pressed={state.pictureInPicture}
                onClick={() =>
                  controller.setPictureInPicture(!state.pictureInPicture)
                }
              />
            )}
          </ScreenChips>
        )}
        {selected && sharer && (
          <StageScreen>
            <CallVideo
              key={sharer.id}
              size="screen"
              stream={selected.stream}
              label={t("media.personScreen", { name: sharer.name })}
            />
          </StageScreen>
        )}
        {localScreen && (
          <div className="mb-3 max-w-xs">
            <CallVideo
              stream={localScreen.stream}
              label={t("media.yourSharedScreen")}
            />
          </div>
        )}
        {(cameras.length > 0 || localCamera) && (
          <div
            className={`mb-3 grid gap-2 ${
              primary
                ? `h-full max-h-[62dvh] grid-rows-[minmax(0,1fr)] ${cameras.length && localCamera ? "grid-cols-[1fr_clamp(76px,24%,200px)]" : "grid-cols-1"}`
                : "[grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))]"
            }`}
          >
            {cameras.map(({ publication, stream, name }) => (
              <CallVideo
                key={publication.id}
                stream={stream}
                label={t("media.personCamera", { name })}
                caption={name}
                size={primary ? "main" : "tile"}
              />
            ))}
            {localCamera && self && (
              <CallVideo
                key={self.generation}
                stream={localCamera.stream}
                label={t("media.yourCamera")}
                caption={t("workspace.you")}
                size={primary && !cameras.length ? "main" : "tile"}
              />
            )}
          </div>
        )}
        {state.phase === "joining" ? (
          <p className="text-caption text-stage-muted" role="status">
            {t("media.joiningCall")}
          </p>
        ) : joined ? (
          <ParticipantList label={t("media.atTheTable")}>
            {participants.map((participant) => (
              <CallParticipant
                key={participant.id}
                participant={participant}
                canModerate={canModerate}
                name={names.get(participant.userId) ?? t("media.member")}
              />
            ))}
          </ParticipantList>
        ) : null}
      </StageBody>
      <CallErrorRow />
      <StageControls>
        <PrimaryToggles pending={!joined} />
        {joined && <DeafenToggle />}
        {joined && <DevicesMenu />}
        <LeaveButton />
        <EnableAudioButton />
      </StageControls>
    </Stage>
  );
}
