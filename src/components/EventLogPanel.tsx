import { MAX_EVENTS } from "../data";
import type { SdkEvent } from "../types";
import { Icon } from "./Icon";

interface EventLogPanelProps {
  events: SdkEvent[];
  onClear: () => void;
}

export function EventLogPanel({ events, onClear }: EventLogPanelProps) {
  return (
    <section className="panel log-panel" aria-label="SDK 事件日志">
      <header className="log-head">
        <div className="log-title">
          <h2>SDK 事件日志</h2>
          <p>本地模拟 SDK 上报 · 最新事件在前 · 最多保留 {MAX_EVENTS} 条</p>
        </div>
        <div className="log-actions">
          <span className="log-counter">
            {events.length} / {MAX_EVENTS}
          </span>
          <button type="button" className="btn btn-quiet" onClick={onClear} disabled={events.length === 0}>
            <Icon name="trash" size={13} />
            清空
          </button>
        </div>
      </header>

      <div className="log-list" role="log" aria-label="SDK 事件列表" aria-relevant="additions">
        {events.length === 0 ? (
          <p className="log-empty">暂无事件。切换状态或在手机沙盒中互动，日志会实时出现在这里。</p>
        ) : (
          events.map((event) => (
            <div className="log-row" key={event.id} data-kind={event.kind}>
              <span className="log-time">{event.time}</span>
              <span className="log-name">{event.name}</span>
              <span className="log-payload">
                {event.payload.length === 0 ? (
                  <span className="log-payload-empty">—</span>
                ) : (
                  event.payload.map(([key, value]) => (
                    <span className="log-chip" key={`${event.id}-${key}`}>
                      <b>{key}</b>
                      {value}
                    </span>
                  ))
                )}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
