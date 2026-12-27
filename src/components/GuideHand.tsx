import React from 'react';

export type GuideHandMode = 'tap' | 'glide' | 'pinch' | 'point-up' | 'point-down';

interface GuideHandProps {
  mode?: GuideHandMode;
  className?: string;
  label?: string;
}

/**
 * Animated cartoon tutorial hand showing the user where to tap, slide, or pinch.
 */
export function GuideHand({ mode = 'tap', className = '', label }: GuideHandProps) {
  return (
    <div
      className={`guide-hand-wrap mode-${mode} ${className}`}
      aria-hidden="true"
    >
      <span className="guide-hand-ring" />
      <span className="guide-hand-emoji">
        {mode === 'pinch' ? '🤏' : mode === 'glide' ? '👆' : '👆'}
      </span>
      {label && <span className="guide-hand-badge">{label}</span>}
    </div>
  );
}

interface WhiteGuideWidgetProps {
  stepText: string;
  title: string;
  body: React.ReactNode;
  onNext?: () => void;
  nextLabel?: string;
  onDismiss?: () => void;
  className?: string;
}

/**
 * Consistent crisp white-background instruction card used across every beginner guide step.
 */
export function WhiteGuideWidget({
  stepText,
  title,
  body,
  onNext,
  nextLabel = 'Next →',
  onDismiss,
  className = '',
}: WhiteGuideWidgetProps) {
  return (
    <aside className={`white-guide-widget ${className}`} role="status" aria-live="polite">
      <div className="white-guide-head">
        <span className="white-guide-step">{stepText}</span>
        {onDismiss && (
          <button
            type="button"
            className="white-guide-close"
            onClick={onDismiss}
            aria-label="Hide beginner guide"
          >
            Hide
          </button>
        )}
      </div>
      <strong className="white-guide-title">{title}</strong>
      <div className="white-guide-body">{body}</div>
      {onNext && (
        <div className="white-guide-actions">
          <button type="button" className="white-guide-next" onClick={onNext}>
            {nextLabel}
          </button>
        </div>
      )}
    </aside>
  );
}
