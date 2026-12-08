import { useCallback, useEffect, useRef, useState } from 'react';

/** What was stored under `key` but refused: kept, untouched, under `backupKey`. */
export interface RejectedValue {
  key: string;
  /** Where the raw value is kept; meaningful only when `backupWritten`. */
  backupKey: string;
  /** False when no copy could be written: the stored value is then left in place, never overwritten. */
  backupWritten: boolean;
  reason: string;
}

export interface PersistedRead<T> {
  value: T;
  rejected?: RejectedValue;
}

/** Where a refused value is kept, so the write-back that follows cannot destroy it. */
export function backupKeyFor(key: string): string {
  return `${key}.rejected-backup`;
}

/**
 * Read `key` from `storage`. A value that is not JSON, or that `validate`
 * refuses, yields `initialValue` — and, because the hook writes its state
 * straight back to `key`, the raw value is first copied to `backupKeyFor(key)`
 * so it can be recovered by hand.
 */
export function readPersisted<T>(
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  key: string,
  initialValue: T,
  validate?: (value: unknown) => value is T,
): PersistedRead<T> {
  let raw: string | null;
  try {
    raw = storage.getItem(key);
  } catch {
    return { value: initialValue };
  }
  if (raw == null) return { value: initialValue };

  let reason: string;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!validate || validate(parsed)) return { value: parsed as T };
    reason = 'it does not match the cv.json schema';
  } catch {
    reason = 'it is not valid JSON';
  }

  // Never overwrite an earlier backup: take the first free slot
  // (`<key>.rejected-backup`, then `.2`, `.3`, ...). A slot already holding
  // this exact text counts as the backup.
  let backupKey = backupKeyFor(key);
  let backupWritten = false;
  try {
    for (let n = 1; n <= 1000; n += 1) {
      backupKey = n === 1 ? backupKeyFor(key) : `${backupKeyFor(key)}.${n}`;
      const existing = storage.getItem(backupKey);
      if (existing === raw) { backupWritten = true; break; }
      if (existing == null) {
        storage.setItem(backupKey, raw);
        backupWritten = true;
        break;
      }
    }
  } catch {
    // The backup could not be written (quota, private mode): backupWritten
    // stays false and the hook must not overwrite the stored value.
  }
  return { value: initialValue, rejected: { key, backupKey, backupWritten, reason } };
}

/** Write `value` under `key`; false when it was not written (writes held, quota, private mode). */
export function writePersisted<T>(storage: Pick<Storage, 'setItem'>, key: string, value: T, hold: boolean): boolean {
  if (hold) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export interface PersistedStateOptions<T> {
  /** Accept a stored value only when this returns true (e.g. a schema check). */
  validate?: (value: unknown) => value is T;
  /** Called once, after mount, when the stored value was refused. */
  onRejected?: (rejected: RejectedValue) => void;
}

export function usePersistedState<T>(key: string, initialValue: T, options: PersistedStateOptions<T> = {}) {
  const { validate, onRejected } = options;
  const [first] = useState<PersistedRead<T>>(() => readPersisted(localStorage, key, initialValue, validate));
  const [state, setState] = useState<T>(first.value);

  const reported = useRef(false);
  useEffect(() => {
    if (first.rejected && !reported.current) {
      reported.current = true;
      onRejected?.(first.rejected);
    }
  }, [first, onRejected]);

  // When a refused value has no confirmed backup, the stored value is the only
  // copy: never write over it this session.
  const holdWrites = first.rejected !== undefined && !first.rejected.backupWritten;
  /** Write the current state now; false when it could not be stored. */
  const save = useCallback(() => writePersisted(localStorage, key, state, holdWrites), [key, state, holdWrites]);
  useEffect(() => { save(); }, [save]);

  const set = useCallback((valueOrUpdater: T | ((prev: T) => T)) => {
    setState((prev) => (typeof valueOrUpdater === 'function'
      ? (valueOrUpdater as (p: T) => T)(prev)
      : valueOrUpdater));
  }, []);

  const remove = useCallback(() => {
    try { localStorage.removeItem(key); } catch { /* ignore storage errors */ }
  }, [key]);

  return [state, set, remove, save] as const;
}
