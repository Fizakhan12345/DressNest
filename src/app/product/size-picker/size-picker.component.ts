import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Variant } from '../../core/services/shop.service';

@Component({
  selector: 'app-size-picker',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="!oneSize; else left" role="group" aria-label="Size">
      <p class="label">Size</p>
      <div class="flex flex-wrap gap-2">
        <button type="button" *ngFor="let v of shown" (click)="pick.emit(v)" [disabled]="v.stock_qty < 1"
                [attr.aria-pressed]="v.variant_id === selected"
                class="min-w-[48px] h-12 px-3 border transition-colors disabled:text-soft/50 disabled:line-through"
                [ngClass]="v.variant_id === selected ? 'bg-maroon border-maroon text-white' : 'border-line enabled:hover:border-maroon'">
          {{ v.size || 'One size' }}<span *ngIf="v.color" class="text-sm"> {{ v.color }}</span>
        </button>
      </div>
      <p *ngIf="error" class="field-error" role="alert">Choose a size first</p>
      <ng-container *ngTemplateOutlet="left" />
    </div>
    <ng-template #left>
      <p *ngIf="chosen && chosen.stock_qty > 0 && chosen.stock_qty <= 5" class="mt-2 text-sm text-soft">Only {{ chosen.stock_qty }} left</p>
    </ng-template>
  `,
})
export class SizePickerComponent {
  @Input({ required: true }) variants: Variant[] = [];
  @Input() selected: number | null = null;
  @Input() error = false;
  @Output() pick = new EventEmitter<Variant>();

  /** An item without sizes has a single variant with an empty size */
  get oneSize() { return this.shown.length === 1 && !this.shown[0].size && !this.shown[0].color; }

  /** When an item changed between "sizes" and "no sizes", leave out the kind that is no longer used */
  get shown(): Variant[] {
    const single = this.variants.filter(v => !v.size);
    const sized = this.variants.filter(v => v.size);
    if (!single.length || !sized.length) return this.variants;
    return single.some(v => v.stock_qty > 0) ? single : sized;
  }

  get chosen() { return this.variants.find(v => v.variant_id === this.selected); }
}
