import React, { useState } from 'react';
import { useTypewriterPlaceholder } from '../hooks/useTypewriterPlaceholder';
import { PLACEHOLDER_STRINGS } from '../data/placeholders';

export interface AnimatedPlaceholderInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  maxLength?: number;
  className?: string;
  id?: string;
  ariaLabel?: string;
}

export function AnimatedPlaceholderInput({
  value,
  onChange,
  onKeyDown,
  disabled,
  maxLength = 500,
  className = '',
  id,
  ariaLabel
}: AnimatedPlaceholderInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const prefersReducedMotion = typeof window !== 'undefined' && 
    window.matchMedia && 
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Pause typing when focused, when user has typed text, or when reduced motion is preferred
  const isPaused = isFocused || Boolean(value) || prefersReducedMotion;
  const typedText = useTypewriterPlaceholder(PLACEHOLDER_STRINGS, 60, 30, 2500, isPaused);

  const displayPlaceholder = prefersReducedMotion 
    ? "Ask me anything..." 
    : (isPaused && !value ? (typedText || "Ask me anything...") : typedText);

  return (
    <input
      id={id}
      type="text"
      value={value}
      maxLength={maxLength}
      disabled={disabled}
      onChange={onChange}
      onKeyDown={onKeyDown}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      placeholder={displayPlaceholder}
      aria-label={ariaLabel || "Ask Vaibhav a question or enter a command"}
      className={className}
    />
  );
}

export default AnimatedPlaceholderInput;
