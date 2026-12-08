import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cx } from "../../utils";
import "./Field.css";

type FieldChrome = {
  label: string;
  /** Helper text under the control. */
  hint?: string;
  className?: string;
};

type InputProps = FieldChrome & Omit<InputHTMLAttributes<HTMLInputElement>, "className">;
type TextareaProps = FieldChrome & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className">;

/** Labelled single-line text input. The label is always visible; placeholders are only examples. */
export function Input({ label, hint, className, id, ...rest }: InputProps) {
  const auto = useId();
  const fieldId = id ?? auto;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  return (
    <div className={cx("ds-field", className)}>
      <label htmlFor={fieldId} className="ds-field-label">{label}</label>
      <input id={fieldId} className="ds-field-control" aria-describedby={hintId} {...rest} />
      {hint && <p id={hintId} className="ds-field-hint">{hint}</p>}
    </div>
  );
}

/** Labelled multi-line text input. Same styling as Input. */
export function Textarea({ label, hint, className, id, rows = 5, ...rest }: TextareaProps) {
  const auto = useId();
  const fieldId = id ?? auto;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  return (
    <div className={cx("ds-field", className)}>
      <label htmlFor={fieldId} className="ds-field-label">{label}</label>
      <textarea id={fieldId} rows={rows} className="ds-field-control" aria-describedby={hintId} {...rest} />
      {hint && <p id={hintId} className="ds-field-hint">{hint}</p>}
    </div>
  );
}
