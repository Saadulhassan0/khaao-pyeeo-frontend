import { useState } from "react";
import { apiRequest } from "./services/apiClient";
export default function Thread({ item, admin, reload }) {
  const [busy, lock] = useState(false),
    [error, warn] = useState("");
  async function reply(e) {
    e.preventDefault();
    lock(true);
    const form = e.currentTarget,
      text = form.elements.reply.value;
    try {
      await apiRequest("/complaints/" + item._id + (admin ? "" : "/reply"), {
        method: admin ? "PATCH" : "POST",
        body: JSON.stringify(admin ? { adminResponse: text } : { text }),
      });
      form.reset();
      await reload();
    } catch (err) {
      warn(err.message);
    } finally {
      lock(false);
    }
  }
  return (
    <div className="kp-thread">
      {!item.replies?.length && item.adminResponse}
      {item.replies?.map((r, i) => (
        <p key={i}>
          <strong>{r.sender}</strong> {r.text}
        </p>
      ))}
      {(admin || item.status !== "closed") && (
        <form onSubmit={reply}>
          <textarea
            name="reply"
            aria-label="Reply"
            placeholder="Write a reply"
            required
            maxLength={1500}
          />
          <button disabled={busy}>Reply</button>
          {error}
        </form>
      )}
    </div>
  );
}
