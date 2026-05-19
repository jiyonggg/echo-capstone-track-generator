import type { ReactNode } from 'react';

interface FieldProps {
  label: string;
  hint?: ReactNode;
  full?: boolean;
  children: ReactNode;
}

export function Field({ label, hint, full, children }: FieldProps) {
  return (
    <div className={`field${full ? ' full' : ''}`}>
      <label>{label}</label>
      {children}
      {hint && <div className="hint">{hint}</div>}
    </div>
  );
}
