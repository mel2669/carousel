import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  NgZone,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BreakpointKey, BreakpointMeta, TypographySettings } from './typography-controls-dialog.component';
import { TypographyControlsDrawerComponent } from './typography-controls-drawer.component';

export interface Slide {
  title: string;
  body: string;
  ctaLabel: string;
  imageUrl: string;
}

@Component({
  selector: 'app-l-demo',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCardModule,
    MatDividerModule,
    MatTooltipModule,
    TypographyControlsDrawerComponent,
  ],
  templateUrl: './l-demo.component.html',
  styleUrls: ['./l-demo.component.scss'],
})
export class LDemoComponent implements OnInit, AfterViewInit, OnDestroy {
  /**
   * Measured layout width (fallback when `window.innerWidth` is not per-pane).
   * Polypane: prefer `window.__polypane.width` (see polypane.app/docs/detecting-polypane).
   */
  @ViewChild('layoutRoot', { static: true }) layoutRoot?: ElementRef<HTMLElement>;

  private layoutWidthPx: number | null = null;
  private layoutObserver: ResizeObserver | null = null;

  drawerOpen = false;

  constructor(private readonly ngZone: NgZone) {}

  // ─── Primary Nav ──────────────────────────────────────────────────────────
  navItems = ['Item 1', 'Item 2', 'Item 3', 'Item 4', 'Item 5', 'Item 6'];
  mobileMenuOpen = false;

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  // ─── Breadcrumb ───────────────────────────────────────────────────────────
  breadcrumbs = [
    { label: 'Component Library', link: '#' },
    { label: 'Style Guide',       link: '#' },
    { label: 'Design',            link: '#' },
  ];
  currentPage = 'Color Palette';

  // ─── Context Switcher ─────────────────────────────────────────────────────
  viewingAs = 'Baylor College of Medicine';
  institutions = [
    'Baylor College of Medicine',
    'Johns Hopkins University',
    'Harvard Medical School',
  ];

  // ─── Carousel ─────────────────────────────────────────────────────────────
  slides: Slide[] = [
    {
      title: 'Welcome to the American Medical College Application Service (AMCAS) for Schools.',
      body:  'Welcome to the updated AMCAS for Schools homepage. It is now easier than ever to find what you need. View important announcements, see Final Actions status, track key deadlines, access recent AMCAS communications and essential resources, all in one place.',
      ctaLabel: 'Apply Now',
      imageUrl: '/Image.jpg',
    },
    {
      title: 'Track Key Deadlines and Stay On Schedule.',
      body: 'Stay informed about all upcoming deadlines and important dates throughout the admissions cycle.',
      ctaLabel: 'View Deadlines',
      imageUrl: 'https://images.unsplash.com/photo-1666886573553-453e9cdbd967?auto=format&fit=crop&w=2400&q=70',
    },
    {
      title: 'Access AMCAS Communications and Essential Resources.',
      body: 'Access recent AMCAS communications and essential resources, all in one place.',
      ctaLabel: 'Learn More',
      imageUrl: 'https://images.unsplash.com/photo-1758691462268-fbe66c4f3e28?auto=format&fit=crop&w=2400&q=70',
    },
  ];

  currentSlide = 0;
  private autoplayTimer: ReturnType<typeof setInterval> | null = null;
  private hoverPaused = false;
  private drawerPaused = false;

  // Cross-fade image state
  prevImageUrl: string | null = null;
  prevImageOpacity = 0;
  private readonly fadeDurationMs = 500;
  private fadeCleanupTimer: ReturnType<typeof setTimeout> | null = null;
  heroOverlayAlpha = 0.9;
  private overlayAlphaTimer: ReturnType<typeof setTimeout> | null = null;

  private readonly breakpointMeta: Record<BreakpointKey, BreakpointMeta> = {
    xl: { key: 'xl', name: 'Extra Large', widthPx: 1920 },
    lg: { key: 'lg', name: 'Large', widthPx: 1440 },
    md: { key: 'md', name: 'Medium', widthPx: 960 },
    sm: { key: 'sm', name: 'Small', widthPx: 600 },
    xs: { key: 'xs', name: 'Extra Small', widthPx: 375 },
  };

  private readonly defaultTypography: Record<BreakpointKey, TypographySettings> = {
    xl: { headingSizePx: 44, headingWeight: 500, headingLetterSpacingPx: 0, headingLineHeight: 1.12, headingBodyGapPx: 24, headingLineClamp: 0, bodySizePx: 18, bodyWeight: 400, bodyLetterSpacingPx: 0, bodyLineHeight: 1.55, bodyLineClamp: 8 },
    lg: { headingSizePx: 40, headingWeight: 500, headingLetterSpacingPx: 0, headingLineHeight: 1.13, headingBodyGapPx: 24, headingLineClamp: 0, bodySizePx: 16, bodyWeight: 400, bodyLetterSpacingPx: 0, bodyLineHeight: 1.5, bodyLineClamp: 8 },
    md: { headingSizePx: 32, headingWeight: 500, headingLetterSpacingPx: 0, headingLineHeight: 1.16, headingBodyGapPx: 24, headingLineClamp: 0, bodySizePx: 15, bodyWeight: 400, bodyLetterSpacingPx: 0, bodyLineHeight: 1.5, bodyLineClamp: 8 },
    sm: { headingSizePx: 22, headingWeight: 500, headingLetterSpacingPx: 0, headingLineHeight: 1.28, headingBodyGapPx: 16, headingLineClamp: 0, bodySizePx: 14, bodyWeight: 400, bodyLetterSpacingPx: 0, bodyLineHeight: 1.36, bodyLineClamp: 5 },
    xs: { headingSizePx: 20, headingWeight: 500, headingLetterSpacingPx: 0, headingLineHeight: 1.3, headingBodyGapPx: 16, headingLineClamp: 0, bodySizePx: 13, bodyWeight: 400, bodyLetterSpacingPx: 0, bodyLineHeight: 1.38, bodyLineClamp: 6 },
  };

  typographyByBreakpoint: Record<BreakpointKey, TypographySettings> = this.loadTypographyOverrides();
  extraHeadingLinesByBreakpoint: Record<BreakpointKey, string[]> = this.loadExtraLines('heading');
  extraBodyLinesByBreakpoint: Record<BreakpointKey, string[]> = this.loadExtraLines('body');
  headingCopyOverrideByBreakpoint: Record<BreakpointKey, string | null> = this.loadCopyOverrides('heading');
  bodyCopyOverrideByBreakpoint: Record<BreakpointKey, string | null> = this.loadCopyOverrides('body');

  ngOnInit(): void {
    this.startAutoplay();
    const params = new URLSearchParams(window.location.search);
    if (params.get('typeControls') === '1' && params.get('preview') !== '1') {
      this.openTypographyControls();
    }
  }

  ngAfterViewInit(): void {
    const el = this.layoutRoot?.nativeElement;
    if (!el || typeof ResizeObserver === 'undefined') {
      return;
    }
    const applyWidth = (w: number) => {
      if (!Number.isFinite(w) || w <= 0) return;
      this.ngZone.run(() => {
        this.layoutWidthPx = w;
      });
    };
    this.layoutObserver = new ResizeObserver(entries => {
      const entry = entries[0];
      const w = entry?.contentRect?.width;
      if (w != null) applyWidth(w);
    });
    this.layoutObserver.observe(el);
    applyWidth(el.getBoundingClientRect().width);
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    // Ensures breakpoint getters re-run when the pane or window size changes.
  }

  ngOnDestroy(): void {
    if (this.layoutObserver) {
      this.layoutObserver.disconnect();
      this.layoutObserver = null;
    }
    this.stopAutoplay();
    if (this.fadeCleanupTimer) {
      clearTimeout(this.fadeCleanupTimer);
      this.fadeCleanupTimer = null;
    }
    if (this.overlayAlphaTimer) {
      clearTimeout(this.overlayAlphaTimer);
      this.overlayAlphaTimer = null;
    }
  }

  get activeSlide(): Slide {
    return this.slides[this.currentSlide];
  }

  get currentBreakpoint(): BreakpointMeta {
    const w = this.widthForBreakpointSelection();
    if (w <= this.breakpointMeta.xs.widthPx) return this.breakpointMeta.xs;
    if (w <= this.breakpointMeta.sm.widthPx) return this.breakpointMeta.sm;
    if (w <= this.breakpointMeta.md.widthPx) return this.breakpointMeta.md;
    if (w <= this.breakpointMeta.lg.widthPx) return this.breakpointMeta.lg;
    return this.breakpointMeta.xl;
  }

  /**
   * Width used to map to our typography buckets. Polypane exposes true pane width on
   * `window.__polypane`; plain `innerWidth` is often the full app window instead.
   */
  private widthForBreakpointSelection(): number {
    if (typeof window === 'undefined') {
      return this.breakpointMeta.xl.widthPx;
    }
    const polyPane = (window as Window & { __polypane?: { width?: number } }).__polypane;
    const paneW = polyPane?.width;
    if (typeof paneW === 'number' && Number.isFinite(paneW) && paneW > 0) {
      return paneW;
    }
    if (this.layoutWidthPx != null && this.layoutWidthPx > 0) {
      return this.layoutWidthPx;
    }
    if (window.visualViewport && window.visualViewport.width > 0) {
      return window.visualViewport.width;
    }
    return window.innerWidth;
  }

  get heroCssVars(): Record<string, string> {
    const key = this.currentBreakpoint.key;
    const t = this.typographyByBreakpoint[key];
    const headingClamp = Math.max(0, Math.round(Number(t.headingLineClamp) || 0));
    const bodyClamp = Math.max(1, Math.round(Number(t.bodyLineClamp) || 8));
    return {
      '--carousel-heading-size': `${t.headingSizePx}px`,
      '--carousel-heading-weight': `${t.headingWeight}`,
      '--carousel-heading-letter-spacing': `${t.headingLetterSpacingPx}px`,
      '--carousel-heading-lh': `${t.headingLineHeight}`,
      '--carousel-heading-body-gap': `${t.headingBodyGapPx}px`,
      '--carousel-heading-lines': `${headingClamp}`,
      '--carousel-body-size': `${t.bodySizePx}px`,
      '--carousel-body-weight': `${t.bodyWeight}`,
      '--carousel-body-letter-spacing': `${t.bodyLetterSpacingPx}px`,
      '--carousel-body-lh': `${t.bodyLineHeight}`,
      '--carousel-body-lines': `${bodyClamp}`,
      '--hero-overlay-alpha': `${this.heroOverlayAlpha}`,
    };
  }

  get activeSlideTitle(): string {
    const key = this.currentBreakpoint.key;
    const o = this.headingCopyOverrideByBreakpoint[key];
    if (o != null) return o;
    const extras = this.extraHeadingLinesByBreakpoint[key];
    return extras.length ? `${this.activeSlide.title} ${extras.join(' ')}` : this.activeSlide.title;
  }

  get activeSlideBody(): string {
    const key = this.currentBreakpoint.key;
    const o = this.bodyCopyOverrideByBreakpoint[key];
    if (o != null) return o;
    const extras = this.extraBodyLinesByBreakpoint[key];
    return extras.length ? `${this.activeSlide.body} ${extras.join(' ')}` : this.activeSlide.body;
  }

  openTypographyControls(): void {
    this.drawerOpen = true;
    this.drawerPaused = true;
    this.stopAutoplay();
  }

  closeTypographyControls(): void {
    this.drawerOpen = false;
    this.drawerPaused = false;
    this.startAutoplay();
  }

  get drawerMode(): 'side' | 'under-nav' {
    const key = this.currentBreakpoint.key;
    return key === 'xs' || key === 'sm' ? 'under-nav' : 'side';
  }

  onTypographySettingsChange(settings: TypographySettings): void {
    const key = this.currentBreakpoint.key;
    this.typographyByBreakpoint = { ...this.typographyByBreakpoint, [key]: settings };
    this.persist();
  }

  onExtraHeadingLinesChange(lines: string[]): void {
    const key = this.currentBreakpoint.key;
    this.extraHeadingLinesByBreakpoint = { ...this.extraHeadingLinesByBreakpoint, [key]: lines };
    this.persist();
  }

  onExtraBodyLinesChange(lines: string[]): void {
    const key = this.currentBreakpoint.key;
    this.extraBodyLinesByBreakpoint = { ...this.extraBodyLinesByBreakpoint, [key]: lines };
    this.persist();
  }

  onHeadingCopyChange(text: string): void {
    const key = this.currentBreakpoint.key;
    const baseline = this.baselineHeadingCopyForBreakpoint(key);
    this.headingCopyOverrideByBreakpoint = {
      ...this.headingCopyOverrideByBreakpoint,
      [key]: text === baseline ? null : text,
    };
    this.persist();
  }

  onBodyCopyChange(text: string): void {
    const key = this.currentBreakpoint.key;
    const baseline = this.baselineBodyCopyForBreakpoint(key);
    this.bodyCopyOverrideByBreakpoint = {
      ...this.bodyCopyOverrideByBreakpoint,
      [key]: text === baseline ? null : text,
    };
    this.persist();
  }

  resetTypographyToDefaults(): void {
    this.typographyByBreakpoint = { ...this.defaultTypography };
    this.extraHeadingLinesByBreakpoint = { xl: [], lg: [], md: [], sm: [], xs: [] };
    this.extraBodyLinesByBreakpoint = { xl: [], lg: [], md: [], sm: [], xs: [] };
    this.headingCopyOverrideByBreakpoint = { xl: null, lg: null, md: null, sm: null, xs: null };
    this.bodyCopyOverrideByBreakpoint = { xl: null, lg: null, md: null, sm: null, xs: null };
    this.persist();
  }

  openBreakpointPreview(widthPx: number): void {
    // Seed the preview window with the full per-breakpoint state. Each popup is
    // sized to a breakpoint width, so `currentBreakpoint` (from innerWidth) picks
    // the matching bucket — edits in that window only persist under that key.
    const url = new URL(window.location.href);
    url.searchParams.delete('typeControls');
    url.searchParams.set('preview', '1');

    const carry = {
      carouselTypographyByBreakpoint: JSON.stringify(this.typographyByBreakpoint),
      carouselExtraHeadingLinesByBreakpoint: JSON.stringify(this.extraHeadingLinesByBreakpoint),
      carouselExtraBodyLinesByBreakpoint: JSON.stringify(this.extraBodyLinesByBreakpoint),
      carouselHeadingCopyOverrideByBreakpoint: JSON.stringify(this.headingCopyOverrideByBreakpoint),
      carouselBodyCopyOverrideByBreakpoint: JSON.stringify(this.bodyCopyOverrideByBreakpoint),
    };
    // IMPORTANT: do not pre-encode; URLSearchParams will encode once.
    url.searchParams.set('carryState', JSON.stringify(carry));
    const h = Math.min(Math.max(window.innerHeight || 900, 700), 1100);
    const features = `popup=yes,width=${widthPx},height=${h},left=40,top=40`;
    const w = window.open(url.toString(), '_blank', features);
    if (w && 'resizeTo' in w) {
      try {
        w.resizeTo(widthPx, h);
      } catch {
        // ignore
      }
    }
  }

  private persist(): void {
    localStorage.setItem('carouselTypographyByBreakpoint', JSON.stringify(this.typographyByBreakpoint));
    localStorage.setItem('carouselExtraHeadingLinesByBreakpoint', JSON.stringify(this.extraHeadingLinesByBreakpoint));
    localStorage.setItem('carouselExtraBodyLinesByBreakpoint', JSON.stringify(this.extraBodyLinesByBreakpoint));
    localStorage.setItem('carouselHeadingCopyOverrideByBreakpoint', JSON.stringify(this.headingCopyOverrideByBreakpoint));
    localStorage.setItem('carouselBodyCopyOverrideByBreakpoint', JSON.stringify(this.bodyCopyOverrideByBreakpoint));
  }

  private loadTypographyOverrides(): Record<BreakpointKey, TypographySettings> {
    try {
      const raw = localStorage.getItem('carouselTypographyByBreakpoint');
      const parsed = raw ? (JSON.parse(raw) as Partial<Record<BreakpointKey, Partial<TypographySettings>>>) : {};

      const coerce = (key: BreakpointKey): TypographySettings => {
        const base = this.defaultTypography[key];
        const p = parsed[key] ?? {};
        const merged = { ...base, ...p } as TypographySettings;
        // Ensure missing/invalid numeric fields never fall back to browser defaults.
        const headingLineClamp = Number(merged.headingLineClamp);
        const bodyLineClamp = Number(merged.bodyLineClamp);
        return {
          headingSizePx: Number.isFinite(merged.headingSizePx) ? merged.headingSizePx : base.headingSizePx,
          headingWeight: Number.isFinite(merged.headingWeight) ? merged.headingWeight : base.headingWeight,
          headingLetterSpacingPx: Number.isFinite(merged.headingLetterSpacingPx) ? merged.headingLetterSpacingPx : base.headingLetterSpacingPx,
          headingLineHeight: Number.isFinite(merged.headingLineHeight) ? merged.headingLineHeight : base.headingLineHeight,
          headingBodyGapPx:
            Number.isFinite(merged.headingBodyGapPx) && merged.headingBodyGapPx >= 0 && merged.headingBodyGapPx <= 120
              ? merged.headingBodyGapPx
              : base.headingBodyGapPx,
          headingLineClamp:
            Number.isFinite(headingLineClamp) && headingLineClamp >= 0 && headingLineClamp <= 50
              ? Math.round(headingLineClamp)
              : base.headingLineClamp,
          bodySizePx: Number.isFinite(merged.bodySizePx) ? merged.bodySizePx : base.bodySizePx,
          bodyWeight: Number.isFinite(merged.bodyWeight) ? merged.bodyWeight : base.bodyWeight,
          bodyLetterSpacingPx: Number.isFinite(merged.bodyLetterSpacingPx) ? merged.bodyLetterSpacingPx : base.bodyLetterSpacingPx,
          bodyLineHeight: Number.isFinite(merged.bodyLineHeight) ? merged.bodyLineHeight : base.bodyLineHeight,
          bodyLineClamp:
            Number.isFinite(bodyLineClamp) && bodyLineClamp >= 1 && bodyLineClamp <= 50
              ? Math.round(bodyLineClamp)
              : base.bodyLineClamp,
        };
      };
      return {
        xl: coerce('xl'),
        lg: coerce('lg'),
        md: coerce('md'),
        sm: coerce('sm'),
        xs: coerce('xs'),
      };
    } catch {
      return { ...this.defaultTypography };
    }
  }

  private baselineHeadingCopyForBreakpoint(bp: BreakpointKey): string {
    const extras = this.extraHeadingLinesByBreakpoint[bp];
    return extras.length ? `${this.activeSlide.title} ${extras.join(' ')}` : this.activeSlide.title;
  }

  private baselineBodyCopyForBreakpoint(bp: BreakpointKey): string {
    const extras = this.extraBodyLinesByBreakpoint[bp];
    return extras.length ? `${this.activeSlide.body} ${extras.join(' ')}` : this.activeSlide.body;
  }

  private loadCopyOverrides(kind: 'heading' | 'body'): Record<BreakpointKey, string | null> {
    const storageKey =
      kind === 'heading'
        ? 'carouselHeadingCopyOverrideByBreakpoint'
        : 'carouselBodyCopyOverrideByBreakpoint';
    const empty = (): Record<BreakpointKey, string | null> => ({
      xl: null,
      lg: null,
      md: null,
      sm: null,
      xs: null,
    });
    try {
      const raw = localStorage.getItem(storageKey);
      const parsed = raw ? (JSON.parse(raw) as Partial<Record<BreakpointKey, string | null>>) : {};
      const e = empty();
      (['xl', 'lg', 'md', 'sm', 'xs'] as BreakpointKey[]).forEach(k => {
        if (Object.prototype.hasOwnProperty.call(parsed, k) && parsed[k] != null) {
          e[k] = String(parsed[k]);
        }
      });
      return e;
    } catch {
      return empty();
    }
  }

  private loadExtraLines(kind: 'heading' | 'body'): Record<BreakpointKey, string[]> {
    const key = kind === 'heading' ? 'carouselExtraHeadingLinesByBreakpoint' : 'carouselExtraBodyLinesByBreakpoint';
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? (JSON.parse(raw) as Partial<Record<BreakpointKey, string[]>>) : {};
      return {
        xl: parsed.xl ?? [],
        lg: parsed.lg ?? [],
        md: parsed.md ?? [],
        sm: parsed.sm ?? [],
        xs: parsed.xs ?? [],
      };
    } catch {
      return { xl: [], lg: [], md: [], sm: [], xs: [] };
    }
  }

  goToSlide(index: number): void {
    this.setSlide(index);
    this.restartAutoplay();
  }

  prevSlide(): void {
    this.setSlide((this.currentSlide - 1 + this.slides.length) % this.slides.length);
    this.restartAutoplay();
  }

  nextSlide(): void {
    this.setSlide((this.currentSlide + 1) % this.slides.length);
    this.restartAutoplay();
  }

  pauseAutoplay(): void {
    this.hoverPaused = true;
    this.stopAutoplay();
  }

  resumeAutoplay(): void {
    this.hoverPaused = false;
    this.startAutoplay();
  }

  private setSlide(index: number): void {
    if (index === this.currentSlide) return;

    const outgoing = this.slides[this.currentSlide]?.imageUrl;

    // Prevent a flash while the new image paints: temporarily make the overlay fully opaque.
    this.heroOverlayAlpha = 1;
    if (this.overlayAlphaTimer) {
      clearTimeout(this.overlayAlphaTimer);
      this.overlayAlphaTimer = null;
    }

    this.currentSlide = index;

    if (!outgoing) return;

    if (this.fadeCleanupTimer) {
      clearTimeout(this.fadeCleanupTimer);
      this.fadeCleanupTimer = null;
    }

    this.prevImageUrl = outgoing;
    this.prevImageOpacity = 1;
    // Use a double rAF so the browser paints opacity=1
    // before transitioning to 0 (otherwise it can look instantaneous).
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this.prevImageOpacity = 0;
      });
    });

    // Restore the overlay opacity after the fade has started.
    this.overlayAlphaTimer = setTimeout(() => {
      this.heroOverlayAlpha = 0.9;
      this.overlayAlphaTimer = null;
    }, 120);

    this.fadeCleanupTimer = setTimeout(() => {
      this.prevImageUrl = null;
      this.fadeCleanupTimer = null;
    }, this.fadeDurationMs + 50);
  }

  private startAutoplay(): void {
    if (this.hoverPaused || this.drawerPaused) return;
    if (this.autoplayTimer) return;
    this.autoplayTimer = setInterval(() => this.nextSlide(), 6000);
  }

  private stopAutoplay(): void {
    if (this.autoplayTimer) {
      clearInterval(this.autoplayTimer);
      this.autoplayTimer = null;
    }
  }

  private restartAutoplay(): void {
    this.stopAutoplay();
    this.startAutoplay();
  }

  // ─── Footer ───────────────────────────────────────────────────────────────
  footerLinks = [
    { label: 'Contact Us',           href: '#' },
    { label: 'Follow Us',            href: '#' },
    { label: 'Supported Browsers',   href: '#' },
    { label: 'Web Accessibility',    href: '#' },
    { label: 'AAMC Terms and Conditions', href: '#' },
    { label: 'Privacy Statement',    href: '#' },
  ];
  buildVersion = '20.2.0-20230524.130815';
}
