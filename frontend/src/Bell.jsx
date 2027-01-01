import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { Bell as Icon } from "lucide-react";
import { apiRequest, API_BASE_URL, TOKEN_KEY } from "./services/apiClient";
export default function Bell({ open, toggle }) {
  const [items, set] = useState([]),
    [count, badge] = useState(0),
    [more, extend] = useState(false),
    [error, warn] = useState("");
  const seq = useRef(0);
  const refresh = useCallback(async (offset = 0) => {
    if (!sessionStorage.getItem(TOKEN_KEY)) return;
    const n = ++seq.current;
    try {
      const data = await apiRequest("/alerts?offset=" + offset);
      if (n !== seq.current) return;
      badge(data.unread);
      extend(data.items.length === 30);
      warn("");
      set((old) => (offset ? [...old, ...data.items] : data.items));
    } catch (e) {
      warn(e.message);
    }
  }, []);
  useEffect(() => {
    const control = new AbortController();
    let timer, debounce, connected = false;
    async function connect() {
      try {
        if (!sessionStorage.getItem(TOKEN_KEY)) return;
        const res = await fetch(API_BASE_URL + "/alerts/events", {
          headers: { Authorization: "Bearer " + sessionStorage.getItem(TOKEN_KEY) },
          signal: control.signal,
        });
        if (!res.ok) throw Error();
        const stream = res.body.pipeThrough(new TextDecoderStream()).getReader();
        let buffer = "",
          first = true;
        while (true) {
          const { value, done } = await stream.read();
          if (done) break;
          buffer += value;
          const events = buffer.split("\n\n");
          buffer = events.pop();
          for (const msg of events)
            if (msg.includes("data:")) {
              if (first) {
                first = false;
                if (connected) window.dispatchEvent(new Event("kp:update"));
                connected = true;
                refresh();
                continue;
              }
              clearTimeout(debounce);
              debounce = setTimeout(() => {
                refresh();
                window.dispatchEvent(new Event("kp:update"));
              }, 150);
            }
        }
      } catch {
        if (!control.signal.aborted) refresh();
      }
      if (!control.signal.aborted) timer = setTimeout(connect, 10000);
    }
    connect();
    return () => {
      control.abort();
      clearTimeout(timer);
      clearTimeout(debounce);
    };
  }, [refresh]);
  async function mark(id) {
    try {
      await apiRequest("/alerts/" + id + "/read", { method: "PATCH" });
      refresh();
    } catch (e) {
      warn(e.message);
    }
  }
  return (
    <div className="kp-bell">
      <button
        aria-label={"Notifications, " + count + " unread"}
        aria-expanded={open}
        onClick={() => {
          toggle();
          if (!open) refresh();
        }}
      >
        <Icon />
        {count > 0 && <b>{count}</b>}
      </button>
      {open && (
        <aside className="kp-notices">
          <h3>Notifications</h3>
          <button onClick={() => mark("all")}>Mark all read</button>
          {error || (!items.length && <p>You’re up to date.</p>)}
          {items.map((i) => (
            <Link
              key={i._id}
              className={i.read ? "" : "fresh"}
              onClick={() => {
                if (!i.read) mark(i._id);
              }}
              to={i.path}
            >
              <strong>{i.title}</strong>
              <small>{new Date(i.createdAt).toLocaleString()}</small>
              <p>{i.message}</p>
            </Link>
          ))}
          {more && <button onClick={() => refresh(items.length)}>Older notifications</button>}
        </aside>
      )}
    </div>
  );
}
