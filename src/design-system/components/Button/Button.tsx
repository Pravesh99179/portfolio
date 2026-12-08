import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { cx } from "../../utils";
import { RollText } from "../RollText/RollText";
import "./Button.css";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

type Common = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Icon or glyph after the label, for example "→" or "↗". It nudges on hover. */
  iconEnd?: ReactNode;
  /** Letter-roll the label on hover. On by default when the label is a plain string. */
  roll?: boolean;
  className?: string;
  children: ReactNode;
};

type AsButton = Common & ButtonHTMLAttributes<HTMLButtonElement> & { to?: never; href?: never };
type AsRoute = Common & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { to: string; href?: never };
type AsAnchor = Common & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; to?: never };

export type ButtonProps = AsButton | AsRoute | AsAnchor;

/**
 * The one button. It renders a <button>, a router <Link> (pass `to`), or an <a> (pass `href`),
 * with the same look in every case.
 */
export function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", iconEnd, roll = true, className, children, ...rest } = props;
  const classes = cx("ds-button", `ds-button--${variant}`, `ds-button--${size}`, className);
  const content = (
    <>
      {typeof children === "string" && roll ? <RollText>{children}</RollText> : <span>{children}</span>}
      {iconEnd != null && <span className="ds-button-icon" aria-hidden="true">{iconEnd}</span>}
    </>
  );

  if ("to" in rest && rest.to != null) {
    const { to, ...anchor } = rest as Omit<AsRoute, keyof Common>;
    return <Link to={to} className={classes} {...anchor}>{content}</Link>;
  }
  if ("href" in rest && rest.href != null) {
    return <a className={classes} {...(rest as Omit<AsAnchor, keyof Common>)}>{content}</a>;
  }
  const { type = "button", ...button } = rest as Omit<AsButton, keyof Common>;
  return <button type={type} className={classes} {...button}>{content}</button>;
}
