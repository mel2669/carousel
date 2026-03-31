import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

import type { BreakpointMeta, TypographySettings } from './typography-controls-dialog.component';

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
          <div class="grid">
            <mat-form-field appearance="outline">
              <mat-label>Font size (px)</mat-label>
              <input matInput type="number" [formControl]="form.controls.headingSizePx" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Weight</mat-label>
              <input matInput type="number" step="100" [formControl]="form.controls.headingWeight" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Letter spacing (px)</mat-label>
              <input matInput type="number" step="0.01" [formControl]="form.controls.headingLetterSpacingPx" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Line height (unitless)</mat-label>
              <input matInput type="number" step="0.01" [formControl]="form.controls.headingLineHeight" />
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
          <div class="grid">
            <mat-form-field appearance="outline">
              <mat-label>Font size (px)</mat-label>
              <input matInput type="number" [formControl]="form.controls.bodySizePx" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Weight</mat-label>
              <input matInput type="number" step="100" [formControl]="form.controls.bodyWeight" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Letter spacing (px)</mat-label>
              <input matInput type="number" step="0.01" [formControl]="form.controls.bodyLetterSpacingPx" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Line height (unitless)</mat-label>
              <input matInput type="number" step="0.01" [formControl]="form.controls.bodyLineHeight" />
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
      position: sticky;
      top: 0;
      background: #fff;
      z-index: 2;
    }
    .drawer__header-actions { display: inline-flex; align-items: center; gap: 8px; }
    .drawer__title { font-size: 14px; font-weight: 700; }
    .drawer__content { padding: 16px; display: flex; flex-direction: column; gap: 16px; }
    .section { display: flex; flex-direction: column; gap: 12px; }
    .section__title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #002c57; }
    .bp-row { display: flex; flex-wrap: wrap; gap: 8px; }
    .bp-btn { height: 32px; }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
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
      width: min(420px, 92vw);
      transform: translateX(100%);
      transition: transform 220ms ease;
      z-index: 1000;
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
    .drawer--under-nav.drawer--open { max-height: 85vh; }

    @media (max-width: 560px) { .grid { grid-template-columns: 1fr; } }
  `],
})
export class TypographyControlsDrawerComponent implements OnChanges {
  @Input({ required: true }) open = false;
  @Input({ required: true }) mode: DrawerMode = 'side';
  @Input({ required: true }) breakpoint!: BreakpointMeta;
  @Input({ required: true }) settings!: TypographySettings;
  @Input({ required: true }) extraHeadingLines: string[] = [];
  @Input({ required: true }) extraBodyLines: string[] = [];

  @Output() close = new EventEmitter<void>();
  @Output() reset = new EventEmitter<void>();
  @Output() openPreview = new EventEmitter<number>();
  @Output() settingsChange = new EventEmitter<TypographySettings>();
  @Output() extraHeadingLinesChange = new EventEmitter<string[]>();
  @Output() extraBodyLinesChange = new EventEmitter<string[]>();

  form;

  constructor(private readonly fb: FormBuilder) {
    this.form = this.fb.nonNullable.group({
      headingSizePx: [16, [Validators.required, Validators.min(8), Validators.max(120)]],
      headingWeight: [500, [Validators.required, Validators.min(100), Validators.max(900)]],
      headingLetterSpacingPx: [0, [Validators.required, Validators.min(-5), Validators.max(10)]],
      headingLineHeight: [1.2, [Validators.required, Validators.min(0.8), Validators.max(3)]],
      bodySizePx: [14, [Validators.required, Validators.min(8), Validators.max(60)]],
      bodyWeight: [400, [Validators.required, Validators.min(100), Validators.max(900)]],
      bodyLetterSpacingPx: [0, [Validators.required, Validators.min(-5), Validators.max(10)]],
      bodyLineHeight: [1.4, [Validators.required, Validators.min(0.8), Validators.max(3)]],
    });
    this.form.valueChanges.subscribe(v => {
      if (!this.open) return;
      if (!this.form.valid) return;
      this.settingsChange.emit(this.normalizeSettings(v as TypographySettings));
    });
  }

  get breakpointTitle(): string {
    return `${this.breakpoint.name} Breakpoint - ${this.breakpoint.widthPx}px wide`;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['settings'] && this.settings) {
      this.form.patchValue(this.settings, { emitEvent: false });
    }
  }

  addHeadingLine(): void {
    this.extraHeadingLinesChange.emit([...this.extraHeadingLines, this.generateHeadingLine()]);
  }
  clearHeadingLines(): void {
    this.extraHeadingLinesChange.emit([]);
  }
  addBodyLine(): void {
    this.extraBodyLinesChange.emit([...this.extraBodyLines, this.generateBodyLine()]);
  }
  clearBodyLines(): void {
    this.extraBodyLinesChange.emit([]);
  }

  openPreviewAt(widthPx: number): void {
    // Ensure the latest drawer edits are persisted before opening a preview popup.
    // If the form is temporarily invalid (mid-edit), fall back to the last known-good settings.
    if (this.form.valid) {
      const v = this.form.getRawValue() as TypographySettings;
      this.settingsChange.emit(this.normalizeSettings(v));
    } else if (this.settings) {
      this.settingsChange.emit(this.settings);
    }
    this.openPreview.emit(widthPx);
  }

  private normalizeSettings(s: TypographySettings): TypographySettings {
    const normalizeWeight = (w: number) => {
      const clamped = Math.min(900, Math.max(100, Math.round(w)));
      return Math.round(clamped / 100) * 100;
    };
    return {
      ...s,
      headingWeight: normalizeWeight(s.headingWeight),
      bodyWeight: normalizeWeight(s.bodyWeight),
    };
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

