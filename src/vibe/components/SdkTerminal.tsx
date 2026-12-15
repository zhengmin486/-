import { MAX_EVENTS } from "../data";
import type { SdkEvent } from "../types";

interface SdkTerminalProps {
  events: SdkEvent[];
  onClear: () => void;
}

export function SdkTerminal({ events, onClear }: SdkTerminalProps) {
  return (
    <section className="sdk-terminal" aria-label="宿主 SDK 事件">
      <header className="sdk-head">
        <div className="sdk-title">
          <span className="sdk-live-dot" aria-hidden="true" />
          <strong>宿主 SDK 事件</strong>
        </div>
        <div className="sdk-actions">
          <span className="sdk-count" aria-live="polite">
            {events.length} / {MAX_EVENTS}
          </span>
          <button
            type="button"
            className="sdk-clear"
            onClick={onClear}
            disabled={events.length === 0}
          >
            清空
          </button>
        </div>
      </header>

      <div className="sdk-body" role="log" aria-live="polite" aria-label="SDK 事件列表">
        {events.length === 0 ? (
          <div className="sdk-empty">
            <code>emit('setMood', 'happy')</code>
            <span>还没有事件</span>
          </div>
        ) : (
          events.map((event) => (
            <div key={event.id} className="sdk-line">
              <span className="sdk-time">{event.time}</span>
              <span className="sdk-call">
                <span className="sdk-method">emit</span>
                <span className="sdk-paren">(</span>
                <span className="sdk-name">'{event.name}'</span>
                {event.args.map((arg, index) => (
                  <span key={index}>
                    <span className="sdk-comma">, </span>
                    <span className="sdk-arg">'{arg}'</span>
                  </span>
                ))}
                <span className="sdk-paren">)</span>
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}