import { useEffect, useRef, useState } from "react";
import { FRAME_WIDTH } from "../data";

/**
 * 手机外框按可用宽度缩放，内部 375 × 812 的逻辑视口保持不变。
 * 最小缩放到 0.55，避免窄屏时内容小到无法辨认。
 */
export function usePhoneScale() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const update = () => {
      const available = stage.clientWidth;
      if (available <= 0) return;
      const next = Math.min(1, Math.max(0.55, available / FRAME_WIDTH));
      setScale(Number(next.toFixed(4)));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return { stageRef, scale };
}
