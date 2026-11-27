import { Injectable, effect, signal } from '@angular/core';

const STORAGE_KEY = 'lg-track';

function loadLastCode(): string {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: { lastCode?: string }; lastCode?: string };
      return parsed.state?.lastCode ?? parsed.lastCode ?? '';
    }
  } catch {}
  return '';
}

@Injectable({ providedIn: 'root' })
export class TrackService {
  /** current draft value in the public tracking input */
  readonly draft = signal('');
  /** last successfully tracked code (persisted so /rastrear remembers it) */
  readonly lastCode = signal(loadLastCode());

  constructor() {
    // Only the lastCode is persisted (mirrors the React `lg-track` partialize).
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ lastCode: this.lastCode() }));
      } catch {}
    });
  }

  setDraft(v: string) {
    this.draft.set(v);
  }
  setLastCode(code: string) {
    this.lastCode.set(code);
    this.draft.set(code);
  }
  clear() {
    this.draft.set('');
    this.lastCode.set('');
  }
}
