import { useState, type ComponentProps, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "@/client/features/i18n/use-i18n";
import { buttonStyles } from "@vaskel/ui/components/control-styles";
import { ModalDialog as Dialog } from "@vaskel/ui/components/dialog";

/** Portal out of the opener's typography, including headings and menus. */
export function ModalDialog(
  props: Omit<ComponentProps<typeof Dialog>, "closeLabel">,
) {
  const { t } = useI18n();
  return createPortal(
    <Dialog {...props} closeLabel={t("common.close")} />,
    document.body,
  );
}

/** A button that opens a modal dialog; the content receives `close`. */
export function DialogButton({
  label,
  buttonClass = buttonStyles(),
  title,
  description,
  width,
  children,
}: {
  label: ReactNode;
  buttonClass?: string;
  title: ReactNode;
  description?: ReactNode;
  width?: "default" | "wide";
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <button
        type="button"
        className={buttonClass}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {label}
      </button>
      {open && (
        <ModalDialog
          title={title}
          description={description}
          close={close}
          {...(width ? { width } : {})}
        >
          {children(close)}
        </ModalDialog>
      )}
    </>
  );
}
