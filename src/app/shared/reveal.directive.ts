import { Directive, ElementRef, Input, OnDestroy, afterNextRender, inject } from '@angular/core';

/**
 * Slides an element in the first time it is scrolled to: <section appReveal>.
 * Give a delay in ms to let neighbours follow one another: [appReveal]="i * 90".
 * Without JavaScript, or when the visitor prefers less motion, everything is simply visible.
 */
@Directive({ selector: '[appReveal]', standalone: true })
export class RevealDirective implements OnDestroy {
  @Input('appReveal') delay: number | string = 0;
  private observer?: IntersectionObserver;

  constructor() {
    const el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      const seen = el.getBoundingClientRect().top < window.innerHeight;
      if (seen || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      el.classList.add('reveal');
      this.observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        this.observer?.disconnect();
        el.style.transitionDelay = `${Number(this.delay) || 0}ms`;
        el.classList.add('reveal-in');
        // Leave no trace, so the element's own hover transitions work normally afterwards
        setTimeout(() => {
          el.classList.remove('reveal', 'reveal-in');
          el.style.transitionDelay = '';
        }, 900 + (Number(this.delay) || 0));
      }, { rootMargin: '0px 0px -8% 0px' });
      this.observer.observe(el);
    });
  }

  ngOnDestroy() { this.observer?.disconnect(); }
}
