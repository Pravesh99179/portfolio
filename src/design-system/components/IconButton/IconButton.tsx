import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode, type Ref } from "react";
import { cx } from "../../utils";
import "./IconButton.css";

type Common = {
  /** Required: icon-only buttons have no visible text. */
  label: string;
  children: ReactNode;
  /** Spin the icon on hover and press. Turn off when the icon animates itself. Default true. */
  spin?: boolean;
};

type AsButton = Common & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "children"> & { href?: undefined };
/** With `href` it renders a link; http(s) links open in a new tab. */
type AsLink = Common & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "aria-label" | "children"> & { href: string };

/** Square button for a single icon. The icon spins a little on press for feedback. */
export const IconButton = forwardRef<HTMLElement, AsButton | AsLink>(function IconButton(props, ref) {
  const { label, children, className, spin = true, ...rest } = props;
  const classes = cx("ds-icon-button", !spin && "ds-icon-button--still", className);

  if (typeof rest.href === "string") {
    const external = /^https?:/.test(rest.href);
    return (
      <a
        ref={ref as Ref<HTMLAnchorElement>}
        className={classes}
        aria-label={label}
        title={label}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {children}
      </a>
    );
  }

  const { type = "button", ...buttonRest } = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button ref={ref as Ref<HTMLButtonElement>} type={type} className={classes} aria-label={label} title={label} {...buttonRest}>
      {children}
    </button>
  );
});
