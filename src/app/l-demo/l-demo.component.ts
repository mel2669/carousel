import { Component, OnInit, OnDestroy } from '@angular/core';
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
export class LDemoComponent implements OnInit, OnDestroy {
  drawerOpen = false;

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
      imageUrl: 'https://www.figma.com/api/mcp/asset/914cde9e-38bb-460b-87a5-797f83d6043d',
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
    xl: { headingSizePx: 44, headingWeight: 500, headingLetterSpacingPx: 0, headingLineHeight: 1.08, bodySizePx: 18, bodyWeight: 400, bodyLetterSpacingPx: 0, bodyLineHeight: 1.55 },
    lg: { headingSizePx: 40, headingWeight: 500, headingLetterSpacingPx: 0, headingLineHeight: 1.1, bodySizePx: 16, bodyWeight: 400, bodyLetterSpacingPx: 0, bodyLineHeight: 1.5 },
    md: { headingSizePx: 32, headingWeight: 500, headingLetterSpacingPx: 0, headingLineHeight: 1.12, bodySizePx: 15, bodyWeight: 400, bodyLetterSpacingPx: 0, bodyLineHeight: 1.5 },
    sm: { headingSizePx: 22, headingWeight: 500, headingLetterSpacingPx: 0, headingLineHeight: 1.23, bodySizePx: 14, bodyWeight: 400, bodyLetterSpacingPx: 0, bodyLineHeight: 1.36 },
    xs: { headingSizePx: 20, headingWeight: 500, headingLetterSpacingPx: 0, headingLineHeight: 1.25, bodySizePx: 13, bodyWeight: 400, bodyLetterSpacingPx: 0, bodyLineHeight: 1.38 },
  };

  typographyByBreakpoint: Record<BreakpointKey, TypographySettings> = this.loadTypographyOverrides();
  extraHeadingLinesByBreakpoint: Record<BreakpointKey, string[]> = this.loadExtraLines('heading');
  extraBodyLinesByBreakpoint: Record<BreakpointKey, string[]> = this.loadExtraLines('body');

  ngOnInit(): void {
    this.startAutoplay();
    const params = new URLSearchParams(window.location.search);
    if (params.get('typeControls') === '1' && params.get('preview') !== '1') {
      this.openTypographyControls();
    }
  }

  ngOnDestroy(): void {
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
    const w = window.innerWidth;
    if (w <= this.breakpointMeta.xs.widthPx) return this.breakpointMeta.xs;
    if (w <= this.breakpointMeta.sm.widthPx) return this.breakpointMeta.sm;
    if (w <= this.breakpointMeta.md.widthPx) return this.breakpointMeta.md;
    if (w <= this.breakpointMeta.lg.widthPx) return this.breakpointMeta.lg;
    return this.breakpointMeta.xl;
  }

  get heroCssVars(): Record<string, string> {
    const key = this.currentBreakpoint.key;
    const t = this.typographyByBreakpoint[key];
    return {
      '--carousel-heading-size': `${t.headingSizePx}px`,
      '--carousel-heading-weight': `${t.headingWeight}`,
      '--carousel-heading-letter-spacing': `${t.headingLetterSpacingPx}px`,
      '--carousel-heading-lh': `${t.headingLineHeight}`,
      '--carousel-body-size': `${t.bodySizePx}px`,
      '--carousel-body-weight': `${t.bodyWeight}`,
      '--carousel-body-letter-spacing': `${t.bodyLetterSpacingPx}px`,
      '--carousel-body-lh': `${t.bodyLineHeight}`,
      '--hero-overlay-alpha': `${this.heroOverlayAlpha}`,
    };
  }

  get activeSlideTitle(): string {
    const key = this.currentBreakpoint.key;
    const extras = this.extraHeadingLinesByBreakpoint[key];
    return extras.length ? `${this.activeSlide.title} ${extras.join(' ')}` : this.activeSlide.title;
  }

  get activeSlideBody(): string {
    const key = this.currentBreakpoint.key;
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

  resetTypographyToDefaults(): void {
    const key = this.currentBreakpoint.key;
    this.typographyByBreakpoint = { ...this.typographyByBreakpoint, [key]: this.defaultTypography[key] };
    this.extraHeadingLinesByBreakpoint = { ...this.extraHeadingLinesByBreakpoint, [key]: [] };
    this.extraBodyLinesByBreakpoint = { ...this.extraBodyLinesByBreakpoint, [key]: [] };
    this.persist();
  }

  openBreakpointPreview(widthPx: number): void {
    // Carry over the latest in-memory typography state (even across origins).
    // For preview popups, we intentionally apply the current breakpoint's state
    // to all breakpoint keys so the popup always reflects "what you just set".
    const url = new URL(window.location.href);
    url.searchParams.delete('typeControls');
    url.searchParams.set('preview', '1');
    const key = this.currentBreakpoint.key;
    const settings = this.typographyByBreakpoint[key];
    const headingLines = this.extraHeadingLinesByBreakpoint[key];
    const bodyLines = this.extraBodyLinesByBreakpoint[key];

    const carryTypographyByBreakpoint: Record<BreakpointKey, TypographySettings> = {
      xl: settings,
      lg: settings,
      md: settings,
      sm: settings,
      xs: settings,
    };
    const carryExtraHeadingLinesByBreakpoint: Record<BreakpointKey, string[]> = {
      xl: headingLines,
      lg: headingLines,
      md: headingLines,
      sm: headingLines,
      xs: headingLines,
    };
    const carryExtraBodyLinesByBreakpoint: Record<BreakpointKey, string[]> = {
      xl: bodyLines,
      lg: bodyLines,
      md: bodyLines,
      sm: bodyLines,
      xs: bodyLines,
    };

    const carry = {
      carouselTypographyByBreakpoint: JSON.stringify(carryTypographyByBreakpoint),
      carouselExtraHeadingLinesByBreakpoint: JSON.stringify(carryExtraHeadingLinesByBreakpoint),
      carouselExtraBodyLinesByBreakpoint: JSON.stringify(carryExtraBodyLinesByBreakpoint),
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
  }

  private loadTypographyOverrides(): Record<BreakpointKey, TypographySettings> {
    try {
      const raw = localStorage.getItem('carouselTypographyByBreakpoint');
      const parsed = raw ? (JSON.parse(raw) as Partial<Record<BreakpointKey, TypographySettings>>) : {};
      return {
        xl: parsed.xl ?? this.defaultTypography.xl,
        lg: parsed.lg ?? this.defaultTypography.lg,
        md: parsed.md ?? this.defaultTypography.md,
        sm: parsed.sm ?? this.defaultTypography.sm,
        xs: parsed.xs ?? this.defaultTypography.xs,
      };
    } catch {
      return { ...this.defaultTypography };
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
