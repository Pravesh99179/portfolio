import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "../../utils";
import "./IconButton.css";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> & {
  /** Required: icon-only buttons have no visible text. */
  label: string;
  children: ReactNode;
};

/** Square button for a single icon. The icon spins a little on press for feedback. */
export function IconButton({ label, children, className, type = "button", ...rest }: Props) {
  return (
    <button type={type} className={cx("ds-icon-button", className)} aria-label={label} title={label} {...rest}>
      {children}
    </button>
  );
}
