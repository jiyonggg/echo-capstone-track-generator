import type { Difficulty } from '../../types';
import { Chip } from './Chip';

interface DifficultyChipProps {
  value: Difficulty | null | undefined;
}

export function DifficultyChip({ value }: DifficultyChipProps) {
  const v: Difficulty = value ?? 'MEDIUM';
  const kind = v.toLowerCase() as 'easy' | 'medium' | 'hard';
  return <Chip kind={kind}>{v}</Chip>;
}
