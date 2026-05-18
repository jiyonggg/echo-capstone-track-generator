import type { ReactNode } from 'react';

interface ChipProps {
  kind: 'intro' | 'record' | 'easy' | 'medium' | 'hard';
  children: ReactNode;
}

export function Chip({ kind, children }: ChipProps) {
  return <span className={`chip ${kind}`}>{children}</span>;
}
