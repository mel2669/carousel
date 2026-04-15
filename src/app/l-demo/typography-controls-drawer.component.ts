import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

import { countVisibleCharactersWithLineClamp } from './carousel-visible-text';
import type { BreakpointMeta, TypographySettings } from './typography-controls-dialog.component';
import {
  lineHeightInputValidator,
  lineHeightToInputString,
  parseLineHeightFromInput,
} from './typography-line-height-input';

export type DrawerMode = 'side' | 'under-nav';

@Component({
  selector: 'app-typography-controls-drawer',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
  ],
  template: `
    <div
      class="drawer"
      [class.drawer--open]="open"
      [class.drawer--side]="mode === 'side'"
      [class.drawer--under-nav]="mode === 'under-nav'"
      role="dialog"
      [attr.aria-hidden]="!open"
      [attr.aria-label]="'Typography controls: ' + breakpointTitle"
    >
      <div class="drawer__header">
        <div class="drawer__title">{{ breakpointTitle }}</div>
        <div class="drawer__header-actions">
          <button
            mat-stroked-button
            class="copy-btn"
            (click)="copyTypeControlsSummary()"
            [disabled]="!open"
            [attr.aria-label]="'Copy type controls summary to clipboard'"
          >
            <mat-icon aria-hidden="true">content_copy</mat-icon>
            <span>{{ copyButtonLabel }}</span>
          </button>
          <button mat-button (click)="reset.emit()">Reset to defaults</button>
          <button mat-icon-button aria-label="Close typography controls" (click)="close.emit()">
            <mat-icon>close</mat-icon>
          </button>
        </div>
      </div>

      <div class="drawer__content" *ngIf="open">
        <div class="section">
          <div class="section__title">Breakpoint preview</div>
          <div class="bp-row">
            <button mat-stroked-button class="bp-btn" (click)="openPreviewAt(375)">XS 375</button>
            <button mat-stroked-button class="bp-btn" (click)="openPreviewAt(600)">SM 600</button>
            <button mat-stroked-button class="bp-btn" (click)="openPreviewAt(960)">MD 960</button>
            <button mat-stroked-button class="bp-btn" (click)="openPreviewAt(1440)">LG 1440</button>
            <button mat-stroked-button class="bp-btn" (click)="openPreviewAt(1920)">XL 1920</button>
          </div>
        </div>

        <mat-divider></mat-divider>

        <div class="section">
          <div class="section__title">Heading</div>
          <mat-form-field appearance="outline" class="copy-field">
            <mat-label>Heading copy</mat-label>
            <textarea
              matInput
              rows="3"
              class="copy-textarea"
              [value]="headingCopy"
              (input)="onHeadingCopyInput($event)"
              spellcheck="true"
            ></textarea>
          </mat-form-field>
          <div class="char-count" aria-live="polite">
            Displayed characters (with line clamp): {{ headingVisibleChars }}
          </div>
          <div class="grid">
            <mat-form-field appearance="outline">
              <mat-label>Font size (px)</mat-label>
              <input matInput type="number" step="any" inputmode="decimal" [formControl]="form.controls.headingSizePx" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Weight</mat-label>
              <input matInput type="number" step="any" inputmode="decimal" [formControl]="form.controls.headingWeight" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Letter spacing (px)</mat-label>
              <input matInput type="number" step="any" inputmode="decimal" [formControl]="form.controls.headingLetterSpacingPx" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Line height (unitless)</mat-label>
              <input
                matInput
                type="text"
                inputmode="decimal"
                autocomplete="off"
                spellcheck="false"
                [formControl]="form.controls.headingLineHeight"
              />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Line clamp (0 = none)</mat-label>
              <input matInput type="number" step="1" inputmode="numeric" [formControl]="form.controls.headingLineClamp" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Heading/body gap (px)</mat-label>
              <input matInput type="number" step="any" inputmode="decimal" [formControl]="form.controls.headingBodyGapPx" />
            </mat-form-field>
          </div>
          <div class="actions">
            <button mat-stroked-button (click)="addHeadingLine()">Add generated heading line</button>
            <button mat-stroked-button (click)="clearHeadingLines()" [disabled]="extraHeadingLines.length === 0">Clear</button>
          </div>
        </div>

        <mat-divider></mat-divider>

        <div class="section">
          <div class="section__title">Body</div>
          <mat-form-field appearance="outline" class="copy-field">
            <mat-label>Body copy</mat-label>
            <textarea
              matInput
              rows="4"
              class="copy-textarea"
              [value]="bodyCopy"
              (input)="onBodyCopyInput($event)"
              spellcheck="true"
            ></textarea>
          </mat-form-field>
          <div class="char-count" aria-live="polite">
            Displayed characters (with line clamp): {{ bodyVisibleChars }}
          </div>
          <div class="grid">
            <mat-form-field appearance="outline">
              <mat-label>Font size (px)</mat-label>
              <input matInput type="number" step="any" inputmode="decimal" [formControl]="form.controls.bodySizePx" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Weight</mat-label>
              <input matInput type="number" step="any" inputmode="decimal" [formControl]="form.controls.bodyWeight" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Letter spacing (px)</mat-label>
              <input matInput type="number" step="any" inputmode="decimal" [formControl]="form.controls.bodyLetterSpacingPx" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Line height (unitless)</mat-label>
              <input
                matInput
                type="text"
                inputmode="decimal"
                autocomplete="off"
                spellcheck="false"
                [formControl]="form.controls.bodyLineHeight"
              />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Line clamp (lines)</mat-label>
              <input matInput type="number" step="1" inputmode="numeric" [formControl]="form.controls.bodyLineClamp" />
            </mat-form-field>
          </div>
          <div class="actions">
            <button mat-stroked-button (click)="addBodyLine()">Add generated body line</button>
            <button mat-stroked-button (click)="clearBodyLines()" [disabled]="extraBodyLines.length === 0">Clear</button>
          </div>
        </div>
      </div>
    </div>

    <div class="backdrop" *ngIf="open && mode === 'side'" (click)="close.emit()" aria-hidden="true"></div>
  `,
  styles: [`
    .drawer {
      background: #fff;
      border-left: 1px solid #e0e3e7;
      box-shadow: 0 10px 30px rgba(0,0,0,0.15);
      color: #000;
    }
    .drawer__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      border-bottom: 1px solid #e0e3e7;
      flex-shrink: 0;
      background: #fff;
      z-index: 2;
    }
    .drawer__header-actions { display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
    .drawer__title { font-size: 14px; font-weight: 700; }
    .drawer__content {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      flex: 1;
      min-height: 0;
      overflow-x: hidden;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      overscroll-behavior: contain;
    }
    .copy-btn { height: 32px; }
    .copy-btn mat-icon { margin-right: 6px; font-size: 18px; height: 18px; width: 18px; }
    .section { display: flex; flex-direction: column; gap: 12px; }
    .section__title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #002c57; }
    .bp-row { display: flex; flex-wrap: wrap; gap: 8px; }
    .bp-btn { height: 32px; }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .copy-field { width: 100%; }
    .copy-textarea { resize: vertical; min-height: 64px; }
    .char-count { font-size: 12px; color: #5f6368; margin-top: -4px; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .preview__card { border: 1px solid #e0e3e7; border-radius: 10px; padding: 12px; display: grid; gap: 10px; }
    .preview__heading { color: #002c57; font-family: Roboto, "Helvetica Neue", sans-serif; }
    .preview__body { color: #000; font-family: Roboto, "Helvetica Neue", sans-serif; }
    .backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.25);
      z-index: 999;
    }

    /* Side drawer (md/lg/xl) */
    .drawer--side {
      position: fixed;
      top: 0;
      right: 0;
      height: 100vh;
      height: 100dvh;
      width: min(420px, 92vw);
      transform: translateX(100%);
      transition: transform 220ms ease;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .drawer--side.drawer--open { transform: translateX(0); }

    /* Under-nav drawer (sm/xs) */
    .drawer--under-nav {
      width: 100%;
      max-height: 0;
      overflow: hidden;
      transition: max-height 220ms ease;
      border-top: 1px solid #e0e3e7;
      border-left: 0;
      box-shadow: 0 10px 24px rgba(0,0,0,0.12);
    }
    .drawer--under-nav.drawer--open {
      max-height: 85vh;
      max-height: 85dvh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    @media (max-width: 560px) { .grid { grid-template-columns: 1fr; } }
  `],
})
export class TypographyControlsDrawerComponent implements OnChanges, OnDestroy {
  @Input({ required: true }) open = false;
  @Input({ required: true }) mode: DrawerMode = 'side';
  @Input({ required: true }) breakpoint!: BreakpointMeta;
  @Input({ required: true }) settings!: TypographySettings;
  /** Full heading string currently shown on the carousel (includes overrides). */
  @Input({ required: true }) headingCopy = '';
  @Input({ required: true }) bodyCopy = '';
  @Input({ required: true }) extraHeadingLines: string[] = [];
  @Input({ required: true }) extraBodyLines: string[] = [];

  @Output() close = new EventEmitter<void>();
  @Output() reset = new EventEmitter<void>();
  @Output() openPreview = new EventEmitter<number>();
  @Output() settingsChange = new EventEmitter<TypographySettings>();
  @Output() headingCopyChange = new EventEmitter<string>();
  @Output() bodyCopyChange = new EventEmitter<string>();
  @Output() extraHeadingLinesChange = new EventEmitter<string[]>();
  @Output() extraBodyLinesChange = new EventEmitter<string[]>();

  form;
  headingVisibleChars = 0;
  bodyVisibleChars = 0;

  private copyStatus: 'idle' | 'copied' | 'error' = 'idle';
  private copyStatusTimer: ReturnType<typeof setTimeout> | null = null;
  private measureRaf = 0;

  constructor(
    private readonly fb: FormBuilder,
    private readonly cdr: ChangeDetectorRef,
  ) {
    this.form = this.fb.group({
      headingSizePx: [16, [Validators.required, Validators.min(8), Validators.max(120)]],
      headingWeight: [500, [Validators.required, Validators.min(100), Validators.max(900)]],
      headingLetterSpacingPx: [0, [Validators.required, Validators.min(-5), Validators.max(10)]],
      headingLineHeight: ['1.2', [lineHeightInputValidator(0.8, 3)]],
      headingLineClamp: [0, [Validators.required, Validators.min(0), Validators.max(50)]],
      headingBodyGapPx: [24, [Validators.required, Validators.min(0), Validators.max(120)]],
      bodySizePx: [14, [Validators.required, Validators.min(8), Validators.max(60)]],
      bodyWeight: [400, [Validators.required, Validators.min(100), Validators.max(900)]],
      bodyLetterSpacingPx: [0, [Validators.required, Validators.min(-5), Validators.max(10)]],
      bodyLineHeight: ['1.4', [lineHeightInputValidator(0.8, 3)]],
      bodyLineClamp: [8, [Validators.required, Validators.min(1), Validators.max(50)]],
    });
    this.form.valueChanges.subscribe(v => {
      if (!this.open) return;
      if (!this.form.valid) return;
      this.settingsChange.emit(this.normalizeSettings(this.rawFormToTypographySettings(v as Record<string, unknown>)));
      this.scheduleVisibleCountUpdate();
    });
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (this.open) this.scheduleVisibleCountUpdate();
  }

  ngOnDestroy(): void {
    if (this.copyStatusTimer) {
      clearTimeout(this.copyStatusTimer);
      this.copyStatusTimer = null;
    }
    if (this.measureRaf) {
      cancelAnimationFrame(this.measureRaf);
      this.measureRaf = 0;
    }
  }

  get copyButtonLabel(): string {
    if (this.copyStatus === 'copied') return 'Copied';
    if (this.copyStatus === 'error') return 'Copy failed';
    return 'Copy';
  }

  get breakpointTitle(): string {
    return `${this.breakpoint.name} Breakpoint - ${this.breakpoint.widthPx}px wide`;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['settings'] && this.settings) {
      this.form.patchValue(
        {
          ...this.settings,
          headingLineHeight: lineHeightToInputString(this.settings.headingLineHeight),
          bodyLineHeight: lineHeightToInputString(this.settings.bodyLineHeight),
        },
        { emitEvent: false },
      );
    }
    if (
      this.open &&
      (changes['open'] ||
        changes['headingCopy'] ||
        changes['bodyCopy'] ||
        changes['settings'] ||
        changes['extraHeadingLines'] ||
        changes['extraBodyLines'])
    ) {
      this.scheduleVisibleCountUpdate();
    }
  }

  onHeadingCopyInput(ev: Event): void {
    const v = (ev.target as HTMLTextAreaElement).value;
    this.headingCopyChange.emit(v);
    this.scheduleVisibleCountUpdate();
  }

  onBodyCopyInput(ev: Event): void {
    const v = (ev.target as HTMLTextAreaElement).value;
    this.bodyCopyChange.emit(v);
    this.scheduleVisibleCountUpdate();
  }

  private scheduleVisibleCountUpdate(): void {
    if (!this.open) return;
    if (this.measureRaf) cancelAnimationFrame(this.measureRaf);
    this.measureRaf = requestAnimationFrame(() => {
      this.measureRaf = requestAnimationFrame(() => {
        this.measureRaf = 0;
        this.updateVisibleCounts();
      });
    });
  }

  private updateVisibleCounts(): void {
    const hEl = document.querySelector('.carousel__heading') as HTMLElement | null;
    const bEl = document.querySelector('.carousel__body') as HTMLElement | null;
    if (!hEl || !bEl) {
      this.headingVisibleChars = 0;
      this.bodyVisibleChars = 0;
      this.cdr.markForCheck();
      return;
    }
    const s = this.getBestSettings();
    this.headingVisibleChars = countVisibleCharactersWithLineClamp(hEl, this.headingCopy, s.headingLineClamp);
    this.bodyVisibleChars = countVisibleCharactersWithLineClamp(bEl, this.bodyCopy, s.bodyLineClamp);
    this.cdr.markForCheck();
  }

  addHeadingLine(): void {
    const line = this.generateHeadingLine();
    const next = `${this.headingCopy.trimEnd()} ${line}`.trim();
    this.headingCopyChange.emit(next);
    this.extraHeadingLinesChange.emit([]);
  }
  clearHeadingLines(): void {
    this.extraHeadingLinesChange.emit([]);
  }
  addBodyLine(): void {
    const line = this.generateBodyLine();
    const next = `${this.bodyCopy.trimEnd()} ${line}`.trim();
    this.bodyCopyChange.emit(next);
    this.extraBodyLinesChange.emit([]);
  }
  clearBodyLines(): void {
    this.extraBodyLinesChange.emit([]);
  }

  openPreviewAt(widthPx: number): void {
    // Ensure the latest drawer edits are persisted before opening a preview popup.
    // If the form is temporarily invalid (mid-edit), fall back to the last known-good settings.
    if (this.form.valid) {
      const v = this.form.getRawValue() as Record<string, unknown>;
      this.settingsChange.emit(this.normalizeSettings(this.rawFormToTypographySettings(v)));
    } else if (this.settings) {
      this.settingsChange.emit(this.settings);
    }
    this.openPreview.emit(widthPx);
  }

  async copyTypeControlsSummary(): Promise<void> {
    this.updateVisibleCounts();
    const s = this.getBestSettings();
    const viewportHeight = window.innerHeight;

    const headingClamp =
      s.headingLineClamp > 0 ? String(s.headingLineClamp) : this.readLineClampFromDom('.carousel__heading');
    const bodyClamp =
      s.bodyLineClamp > 0 ? String(s.bodyLineClamp) : this.readLineClampFromDom('.carousel__body');

    const headingDisplayed = this.headingVisibleChars;
    const bodyDisplayed = this.bodyVisibleChars;

    const text = [
      'Carousel Heading:',
      `Copy: ${this.headingCopy}`,
      `Displayed characters (with line clamp): ${headingDisplayed}`,
      `Font-size: ${s.headingSizePx}px`,
      `Font-weight: ${s.headingWeight}`,
      `Letter-spacing: ${s.headingLetterSpacingPx}px`,
      `Line-spacing: ${s.headingLineHeight}`,
      `Heading/body gap: ${s.headingBodyGapPx}px`,
      `Line-clamp: ${headingClamp}`,
      '',
      'Carousel body:',
      `Copy: ${this.bodyCopy}`,
      `Displayed characters (with line clamp): ${bodyDisplayed}`,
      `Font-size: ${s.bodySizePx}px`,
      `Font-weight: ${s.bodyWeight}`,
      `Letter-spacing: ${s.bodyLetterSpacingPx}px`,
      `Line-spacing: ${s.bodyLineHeight}`,
      `Line-clamp: ${bodyClamp}`,
      '',
      'Viewport size:',
      `Height: ${viewportHeight}px`,
      `Breakpoint: ${this.breakpoint.name} (${this.breakpoint.widthPx}px bucket)`,
      '',
    ].join('\n');

    const ok = await this.writeToClipboard(text);
    this.setCopyStatus(ok ? 'copied' : 'error');
  }

  private rawFormToTypographySettings(raw: Record<string, unknown>): TypographySettings {
    return {
      headingSizePx: Number(raw['headingSizePx']),
      headingWeight: Number(raw['headingWeight']),
      headingLetterSpacingPx: Number(raw['headingLetterSpacingPx']),
      headingLineHeight: parseLineHeightFromInput(raw['headingLineHeight'], this.settings.headingLineHeight),
      headingLineClamp: Math.round(Number(raw['headingLineClamp'])),
      headingBodyGapPx: Number(raw['headingBodyGapPx']),
      bodySizePx: Number(raw['bodySizePx']),
      bodyWeight: Number(raw['bodyWeight']),
      bodyLetterSpacingPx: Number(raw['bodyLetterSpacingPx']),
      bodyLineHeight: parseLineHeightFromInput(raw['bodyLineHeight'], this.settings.bodyLineHeight),
      bodyLineClamp: Math.round(Number(raw['bodyLineClamp'])),
    };
  }

  private normalizeSettings(s: TypographySettings): TypographySettings {
    const clampFontWeight = (w: number, fallback: number) => {
      const n = Number(w);
      if (!Number.isFinite(n)) return fallback;
      return Math.min(900, Math.max(100, Math.round(n)));
    };
    const headingLineClamp = Math.max(0, Math.min(50, Math.round(Number(s.headingLineClamp) || 0)));
    const bodyLineClamp = Math.max(1, Math.min(50, Math.round(Number(s.bodyLineClamp) || 8)));
    return {
      ...s,
      headingWeight: clampFontWeight(s.headingWeight, 500),
      bodyWeight: clampFontWeight(s.bodyWeight, 400),
      headingLineClamp,
      headingBodyGapPx: Number.isFinite(Number(s.headingBodyGapPx)) ? Math.max(0, Math.min(120, Number(s.headingBodyGapPx))) : 24,
      bodyLineClamp,
    };
  }

  private getBestSettings(): TypographySettings {
    if (this.form.valid) {
      return this.normalizeSettings(this.rawFormToTypographySettings(this.form.getRawValue() as Record<string, unknown>));
    }
    return this.settings;
  }

  private readLineClampFromDom(selector: string): string {
    try {
      const el = document.querySelector(selector) as HTMLElement | null;
      if (!el) return 'Unknown';
      const styles = window.getComputedStyle(el);
      const clamp = (styles as any).webkitLineClamp ?? styles.getPropertyValue('-webkit-line-clamp');
      const value = String(clamp ?? '').trim();
      if (!value || value === 'none') return 'None';
      return value;
    } catch {
      return 'Unknown';
    }
  }

  private async writeToClipboard(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fall through to legacy clipboard attempt.
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', 'true');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      ta.style.pointerEvents = 'none';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  private setCopyStatus(status: 'idle' | 'copied' | 'error'): void {
    this.copyStatus = status;
    if (this.copyStatusTimer) {
      clearTimeout(this.copyStatusTimer);
      this.copyStatusTimer = null;
    }
    if (status !== 'idle') {
      this.copyStatusTimer = setTimeout(() => {
        this.copyStatus = 'idle';
        this.copyStatusTimer = null;
      }, 1500);
    }
  }

  private generateHeadingLine(): string {
    const options = [
      'Streamline clinical review.',
      'Support admissions decisions.',
      'Keep your team aligned.',
      'Act on key updates faster.',
    ];
    return options[Math.floor(Math.random() * options.length)];
  }

  private generateBodyLine(): string {
    const options = [
      'Review updates, track status, and access resources in one place.',
      'See what changed since your last visit and prioritize next steps.',
      'Keep deadlines visible and communications easy to find.',
      'Designed for busy teams—clear, scannable, and dependable.',
    ];
    return options[Math.floor(Math.random() * options.length)];
  }
}

