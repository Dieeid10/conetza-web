import { sanitizeEvent, visitSource, type DemoEvent } from "./sanitize";

const ENDPOINT = "/api/events";

/** `track` adds the source by itself. */
type TrackedEvent = Exclude<DemoEvent, { name: "visit" }> | { name: "visit"; page: string };

// Lives as long as the page load: later visits are navigation inside the site (AC-17.2).
let sourceSent = false;

/** Sends an anonymous event from the browser. Never waits and never throws (AC-17.6). */
export function track(event: TrackedEvent): void {
  try {
    const clean = sanitizeEvent(event.name === "visit" ? withSource(event) : event);
    if (!clean) return;
    const body = JSON.stringify(clean);

    // sendBeacon is delivered even if the tab closes.
    if (navigator.sendBeacon?.(ENDPOINT, body)) return;
    void fetch(ENDPOINT, { method: "POST", body, keepalive: true }).catch(() => {});
  } catch {
    // Losing an event is better than breaking what the visitor is doing.
  }
}

function withSource(event: { name: "visit"; page: string }): DemoEvent {
  if (sourceSent) return event;
  sourceSent = true;
  const source = visitSource({
    search: location.search,
    referrer: document.referrer,
    host: location.host,
  });
  return source ? { ...event, source } : event;
}
