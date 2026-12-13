import { apiFailure, errorMessage } from "@/client/api/errors";
import { message, type UiMessage } from "@/client/features/i18n/messages";

/** Notification commands explain their own outcomes; the shared table speaks for chat. */
export function notificationErrorMessage(error: unknown): UiMessage {
  const failure = apiFailure(error);
  if (failure?.failure === "http")
    switch (failure.code) {
      case "stale_revision":
        return message("notifications.staleRevision");
      case "not_found":
        return message("notifications.deviceGone");
      case "command_conflict":
      case "command_expired":
        return message("notifications.enableConflict");
    }
  return errorMessage(error);
}
