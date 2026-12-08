import { useId, type ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { isMonthOrBlank } from '@/lib/cv-json';

/**
 * A month field that never hides what is stored. Desktop Firefox and Safari
 * take free text in <input type="month">, so a draft such as "June 2020" can be
 * stored; Chrome then shows the field as blank. The note shows the stored text.
 */
export function MonthInput({ value, ...props }: ComponentProps<typeof Input> & { value: string }) {
  const noteId = useId();
  const isDraft = !isMonthOrBlank(value);
  return (
    <>
      <Input
        {...props}
        type="month"
        value={value}
        aria-invalid={isDraft || undefined}
        aria-describedby={isDraft ? noteId : undefined}
      />
      {isDraft && (
        <p id={noteId} className="text-xs text-destructive">
          Saved as "{value}". Use YYYY-MM, for example 2020-06.
        </p>
      )}
    </>
  );
}
