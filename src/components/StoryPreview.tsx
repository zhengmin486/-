import { useState } from "react";

export interface StoryChoice {
  label: string;
  detail: string;
}

interface StoryPreviewProps {
  title: string;
  paragraphs: string[];
  choices: StoryChoice[];
  disabled?: boolean;
  onChoice?: (choice: StoryChoice) => void;
}

/**
 * Adapted from InkPad's StoryPreview presentation patterns:
 * transcript paragraphs and reader-facing choice controls.
 * Runtime, compilation, and editor state are intentionally not included.
 */
export function StoryPreview({
  title,
  paragraphs,
  choices,
  disabled = false,
  onChoice,
}: StoryPreviewProps) {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <div className={`story-preview ${disabled ? "is-disabled" : ""}`}>
      <header className="story-preview-header">
        <span className="story-preview-label">STORY PREVIEW</span>
        <h3>{title}</h3>
      </header>

      <div className="story-preview-copy">
        <div className="story-transcript">
          {paragraphs.map((paragraph, index) => (
            <p className="story-entry" key={index}>{paragraph}</p>
          ))}
          {selected !== null && (
            <>
              <div className="story-choice-divider">
                <span />
                <span>{choices[selected].label}</span>
                <span />
              </div>
              <p className="story-entry story-response">{choices[selected].detail}</p>
            </>
          )}
        </div>

        {selected === null ? (
          <div className="story-choice-list" aria-label="故事选项">
            {choices.map((choice, index) => (
              <button
                className="story-choice"
                key={choice.label}
                type="button"
                disabled={disabled}
                onClick={() => {
                  setSelected(index);
                  onChoice?.(choice);
                }}
              >
                <span>{choice.label}</span>
                <span aria-hidden="true">→</span>
              </button>
            ))}
          </div>
        ) : (
          <button
            className="story-restart"
            type="button"
            disabled={disabled}
            onClick={() => setSelected(null)}
          >
            重新体验
          </button>
        )}
      </div>
    </div>
  );
}
