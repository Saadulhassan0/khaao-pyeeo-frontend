import { useState } from "react";
import { digits } from "./checks";
import "../../styles/components/authentication.css";
import "./fields.css";
export default function Field({ id, label, error, value, set, type = "text", ...props }) {
  const [visible, toggle] = useState(false);
  const secret = type === "password",
    tel = type === "tel";
  return (
    <div className="kp-field">
      <label htmlFor={id}>{label}</label>
      <div className={"auth-input-wrap" + (error ? " kp-invalid" : "")}>
        <input
          id={id}
          type={secret && visible ? "text" : type}
          value={value}
          onChange={(e) => set?.(tel ? digits(e.target.value) : e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? id + "-error" : undefined}
          inputMode={tel ? "numeric" : undefined}
          {...props}
        />
        {secret && (
          <button
            type="button"
            aria-label={(visible ? "Hide " : "Show ") + label}
            onClick={() => toggle(!visible)}
          >
            {visible ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {error && (
        <small id={id + "-error"} role="alert">
          {error}
        </small>
      )}
    </div>
  );
}
