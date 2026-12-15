import { useEffect, useRef, useState, type CSSProperties } from "react";
import { MOOD_CAPSULES } from "../data";
import type { MoodCapsule } from "../types";
import { Icon } from "./Icon";

interface VoiceCapsuleProps {
  onBack: () => void;
  onEmit: (name: string, ...args: string[]) => void;
  disabled?: boolean;
  onComplete?: (mood: MoodCapsule) => void;
}

type StreamStatus = "idle" | "streaming" | "done";

const TYPE_INTERVAL = 26;

export function VoiceCapsule({ onBack, onEmit, disabled = false, onComplete }: VoiceCapsuleProps) {
  const [moodId, setMoodId] = useState<string>("calm");
  const [status, setStatus] = useState<StreamStatus>("idle");
  const [typed, setTyped] = useState("");
  const [aborted, setAborted] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const mood = MOOD_CAPSULES.find((item) => item.id === moodId) ?? MOOD_CAPSULES[0];

  useEffect(
    () => () => {
      abortRef.current?.abort();
      if (timerRef.current) window.clearInterval(timerRef.current);
    },
    [],
  );

  const beginStream = (nextMood: MoodCapsule) => {
    if (disabled) return;
    const previous = abortRef.current;
    const wasStreaming = Boolean(previous && !previous.signal.aborted);
    if (previous && !previous.signal.aborted) {
      previous.abort();
      onEmit("abort", "voice-stream");
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setAborted(wasStreaming);

    onEmit("setMood", nextMood.hostMood);

    const controller = new AbortController();
    abortRef.current = controller;
    setTyped("");
    setStatus("streaming");
    onEmit("playVoice", nextMood.voice);

    let index = 0;
    const timer = window.setInterval(() => {
      if (controller.signal.aborted) {
        window.clearInterval(timer);
        return;
      }
      index += 1;
      setTyped(nextMood.text.slice(0, index));
      if (index >= nextMood.text.length) {
        window.clearInterval(timer);
        if (timerRef.current === timer) timerRef.current = null;
        if (abortRef.current === controller) abortRef.current = null;
        setStatus("done");
        setAborted(false);
        onCompleteRef.current?.(nextMood);
      }
    }, TYPE_INTERVAL);
    timerRef.current = timer;
  };

  return (
    <div className="play-view" aria-label="AI 情绪语音胶囊">
      <header className="play-bar">
        <button type="button" className="play-back" onClick={onBack} aria-label="返回小小世界">
          <Icon name="chevronLeft" size={18} />
        </button>
        <div className="play-bar-title">
          <strong>AI 情绪语音胶囊</strong>
          <span>能力馆</span>
        </div>
      </header>

      <div className="play-scroll voice-scroll">
        <p className="play-lead">选个心情，听听今天的声音。</p>

        <div className="mood-grid" role="group" aria-label="选择心情">
          {MOOD_CAPSULES.map((item) => {
            const active = item.id === moodId;
            return (
              <button
                key={item.id}
                type="button"
                className="mood-chip"
                data-active={active}
                aria-pressed={active}
                disabled={disabled}
                style={{ "--mood-color": item.color } as CSSProperties}
                onClick={() => {
                  setMoodId(item.id);
                  beginStream(item);
                }}
              >
                <span aria-hidden="true">{item.emoji}</span>
                {item.label}
              </button>
            );
          })}
        </div>

        <section
          className="voice-card"
          style={{ "--mood-color": mood.color } as CSSProperties}
          data-streaming={status === "streaming"}
          aria-label="语音胶囊播放器"
        >
          <div className="voice-head">
            <span
              className="voice-orb"
              style={{
                background: `linear-gradient(135deg, ${mood.color}, color-mix(in srgb, ${mood.color} 55%, #ffffff))`,
              }}
              aria-hidden="true"
            >
              {mood.emoji}
            </span>
            <div className="voice-meta">
              <strong>{mood.voice}</strong>
              <span>
                {status === "streaming" ? "正在生成…" : "约 12 秒"}
              </span>
            </div>
            <span className="voice-badge" data-status={status}>
              {status === "streaming" ? "生成中" : status === "done" ? "已完成" : "待播放"}
            </span>
          </div>

          <div className="waveform" data-streaming={status === "streaming"} aria-hidden="true">
            {Array.from({ length: 26 }).map((_, index) => (
              <span
                key={index}
                className="wave-bar"
                style={{
                  height: `${10 + ((index * 7) % 20)}px`,
                  animationDelay: `${(index % 9) * 0.08}s`,
                }}
              />
            ))}
          </div>

          <p className="voice-text">
            {status === "idle" ? (
              <span className="voice-placeholder">选一种心情开始。</span>
            ) : (
              <>
                {typed}
                {status === "streaming" && <span className="voice-caret" aria-hidden="true" />}
              </>
            )}
          </p>
          <span className="sr-only" role="status" aria-live="polite">
            {status === "streaming"
              ? "正在合成语音旁白"
              : status === "done"
                ? "语音旁白已生成"
                : ""}
          </span>

          {aborted && status === "streaming" && (
            <span className="voice-abort-note">已切换到新的语音</span>
          )}
        </section>

        <button
          type="button"
          className="play-cta voice-cta"
          onClick={() => beginStream(mood)}
          disabled={disabled}
        >
          {status === "streaming"
            ? "重新生成"
            : status === "done"
              ? "再播一次"
              : "播放语音胶囊"}
        </button>
      </div>
      <div className="home-indicator" aria-hidden="true" />
    </div>
  );
}