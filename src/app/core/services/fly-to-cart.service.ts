import { Injectable } from '@angular/core';

/** The product photo shrinks and flies into the cart icon, to show where it went */
@Injectable({ providedIn: 'root' })
export class FlyToCartService {
  fly(src: string) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cart = document.querySelector('.cart-icon')?.getBoundingClientRect();
    const photo = Array.from(document.images)
      .filter(img => img.getAttribute('src') === src)
      .map(img => ({ box: img.getBoundingClientRect(), url: img.currentSrc }))
      .filter(({ box }) => box.width > 0 && box.bottom > 0 && box.top < innerHeight)
      .sort((a, b) => b.box.width - a.box.width)[0];
    if (!cart || !photo) return;

    const { box } = photo;
    const copy = new Image();
    copy.src = photo.url;
    copy.alt = '';
    Object.assign(copy.style, {
      position: 'fixed', left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`,
      objectFit: 'cover', zIndex: '2900', pointerEvents: 'none', transformOrigin: '0 0',
    });
    document.body.appendChild(copy);

    const scale = 26 / box.width;
    const x = cart.left + cart.width / 2 - box.left - 13;
    const y = cart.top + cart.height / 2 - box.top - 13;
    copy.animate([
      { transform: 'none', opacity: .95 },
      { transform: `translate(${x * .45}px, ${y * .75 - 30}px) scale(${Math.max(scale * 2.2, .25)})`, opacity: .95, offset: .55 },
      { transform: `translate(${x}px, ${y}px) scale(${scale})`, opacity: .3 },
    ], { duration: 750, easing: 'cubic-bezier(.4, 0, .3, 1)' }).onfinish = () => copy.remove();
  }
}
