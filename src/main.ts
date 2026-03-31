import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

function seedTypographyStateFromUrl(): void {
  try {
    const url = new URL(window.location.href);
    const state = url.searchParams.get('carryState');
    if (!state) return;
    const decoded = JSON.parse(state) as Record<string, string>;
    for (const [k, v] of Object.entries(decoded)) {
      if (typeof v === 'string' && v.length > 0) localStorage.setItem(k, v);
    }
    url.searchParams.delete('carryState');
    window.history.replaceState({}, '', url.toString());
  } catch {
    // Ignore malformed state.
  }
}

seedTypographyStateFromUrl();

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
