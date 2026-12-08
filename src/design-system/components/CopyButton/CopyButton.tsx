import { useEffect, useRef, useState } from "react";
import { Button, type ButtonSize, type ButtonVariant } from "../Button/Button";

type Props = {
  /** The text put on the clipboard. */
  value: string;
  label?: string;
  copiedLabel?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
};

/**
 * Copies `value` to the clipboard and confirms in place for two seconds.
 * The confirmation is announced to screen readers through a live region.
 */
export function CopyButton({ value, label = "Copy", copiedLabel = "Copied", variant = "secondary", size = "sm", className }: Props) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; the value is still visible next to the button.
    }
  };

  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={copy} iconEnd={copied ? "✓" : undefined} roll={!copied}>
        {copied ? copiedLabel : label}
      </Button>
      <span className="visually-hidden" role="status">{copied ? `${copiedLabel}: ${value}` : ""}</span>
    </>
  );
}
