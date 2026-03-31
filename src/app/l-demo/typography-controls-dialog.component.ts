import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export type BreakpointKey = 'xl' | 'lg' | 'md' | 'sm' | 'xs';

export interface TypographySettings {
  headingSizePx: number;
  headingWeight: number;
  headingLetterSpacingPx: number;
  headingLineHeight: number; // unitless
  bodySizePx: number;
  bodyWeight: number;
  bodyLetterSpacingPx: number;
  bodyLineHeight: number; // unitless
}

export interface BreakpointMeta {
  key: BreakpointKey;
  name: string;
  widthPx: number;
}

export interface TypographyDialogData {
  breakpoint: BreakpointMeta;
  settings: TypographySettings;
  extraHeadingLines: string[];
  extraBodyLines: string[];
}

export interface TypographyDialogResult {
  settings: TypographySettings;
  extraHeadingLines: string[];
  extraBodyLines: string[];
}

@Component({
  selector: 'app-typography-controls-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data.breakpoint.name }} Breakpoint - {{ data.breakpoint.widthPx }}px wide</h2>

    <div mat-dialog-content class="content">
      <div class="section">
        <h3 class="section__title">Heading</h3>
        <div class="grid">
          <mat-form-field appearance="outline">
            <mat-label>Font size (px)</mat-label>
            <input matInput type="number" [formControl]="form.controls.headingSizePx" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Weight</mat-label>
            <input matInput type="number" [formControl]="form.controls.headingWeight" />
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
          <button mat-stroked-button (click)="clearHeadingLines()" [disabled]="extraHeadingLines.length === 0">Clear heading lines</button>
        </div>
      </div>

      <mat-divider></mat-divider>

      <div class="section">
        <h3 class="section__title">Body</h3>
        <div class="grid">
          <mat-form-field appearance="outline">
            <mat-label>Font size (px)</mat-label>
            <input matInput type="number" [formControl]="form.controls.bodySizePx" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Weight</mat-label>
            <input matInput type="number" [formControl]="form.controls.bodyWeight" />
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
          <button mat-stroked-button (click)="clearBodyLines()" [disabled]="extraBodyLines.length === 0">Clear body lines</button>
        </div>
      </div>

      <mat-divider></mat-divider>

      <div class="preview">
        <h3 class="section__title">Preview (current breakpoint)</h3>
        <div
          class="preview__card"
          [style.fontFamily]="'Roboto, Helvetica Neue, sans-serif'"
        >
          <div
            class="preview__heading"
            [style.fontSize.px]="form.value.headingSizePx"
            [style.fontWeight]="form.value.headingWeight"
            [style.letterSpacing.px]="form.value.headingLetterSpacingPx"
            [style.lineHeight]="form.value.headingLineHeight"
          >
            Heading preview{{ extraHeadingLines.length ? ' — ' + extraHeadingLines.join(' ') : '' }}
          </div>
          <div
            class="preview__body"
            [style.fontSize.px]="form.value.bodySizePx"
            [style.fontWeight]="form.value.bodyWeight"
            [style.letterSpacing.px]="form.value.bodyLetterSpacingPx"
            [style.lineHeight]="form.value.bodyLineHeight"
          >
            Body preview{{ extraBodyLines.length ? ' ' + extraBodyLines.join(' ') : '' }}
          </div>
        </div>
      </div>
    </div>

    <div mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-flat-button color="primary" (click)="onSave()" [disabled]="form.invalid">Apply</button>
    </div>
  `,
  styles: [`
    .content { display: flex; flex-direction: column; gap: 16px; }
    .section { display: flex; flex-direction: column; gap: 12px; }
    .section__title { margin: 0; font-size: 14px; font-weight: 600; }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .preview { display: flex; flex-direction: column; gap: 12px; }
    .preview__card { border: 1px solid #e0e3e7; border-radius: 8px; padding: 12px; background: #fff; display: grid; gap: 8px; }
    .preview__heading { color: #002c57; }
    .preview__body { color: #000; }
    @media (max-width: 560px) { .grid { grid-template-columns: 1fr; } }
  `],
})
export class TypographyControlsDialogComponent {
  extraHeadingLines: string[];
  extraBodyLines: string[];
  form;

  constructor(
    private readonly fb: FormBuilder,
    private readonly dialogRef: MatDialogRef<TypographyControlsDialogComponent, TypographyDialogResult>,
    @Inject(MAT_DIALOG_DATA) public readonly data: TypographyDialogData,
  ) {
    this.extraHeadingLines = [...data.extraHeadingLines];
    this.extraBodyLines = [...data.extraBodyLines];
    this.form = this.fb.nonNullable.group({
      headingSizePx: [data.settings.headingSizePx, [Validators.required, Validators.min(8), Validators.max(120)]],
      headingWeight: [data.settings.headingWeight, [Validators.required, Validators.min(100), Validators.max(900)]],
      headingLetterSpacingPx: [data.settings.headingLetterSpacingPx, [Validators.required, Validators.min(-5), Validators.max(10)]],
      headingLineHeight: [data.settings.headingLineHeight, [Validators.required, Validators.min(0.8), Validators.max(3)]],
      bodySizePx: [data.settings.bodySizePx, [Validators.required, Validators.min(8), Validators.max(60)]],
      bodyWeight: [data.settings.bodyWeight, [Validators.required, Validators.min(100), Validators.max(900)]],
      bodyLetterSpacingPx: [data.settings.bodyLetterSpacingPx, [Validators.required, Validators.min(-5), Validators.max(10)]],
      bodyLineHeight: [data.settings.bodyLineHeight, [Validators.required, Validators.min(0.8), Validators.max(3)]],
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    const v = this.form.getRawValue();
    const normalizeWeight = (w: number) => {
      const clamped = Math.min(900, Math.max(100, Math.round(w)));
      return Math.round(clamped / 100) * 100; // Roboto weights are 100-step increments
    };
    this.dialogRef.close({
      settings: {
        ...v,
        headingWeight: normalizeWeight(v.headingWeight),
        bodyWeight: normalizeWeight(v.bodyWeight),
      },
      extraHeadingLines: this.extraHeadingLines,
      extraBodyLines: this.extraBodyLines,
    });
  }

  addHeadingLine(): void {
    this.extraHeadingLines = [...this.extraHeadingLines, this.generateHeadingLine()];
  }

  addBodyLine(): void {
    this.extraBodyLines = [...this.extraBodyLines, this.generateBodyLine()];
  }

  clearHeadingLines(): void {
    this.extraHeadingLines = [];
  }

  clearBodyLines(): void {
    this.extraBodyLines = [];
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

