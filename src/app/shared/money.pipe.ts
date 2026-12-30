import { Pipe, PipeTransform } from '@angular/core';

/** ₹1,299 for whole rupees, ₹999.90 when there are paise. Never rounds the price. */
@Pipe({ name: 'money', standalone: true })
export class MoneyPipe implements PipeTransform {
  transform(value: number | string | null | undefined): string {
    const amount = Number(value ?? 0);
    const digits = Number.isInteger(amount) ? 0 : 2;
    return '₹' + amount.toLocaleString('en-IN', { minimumFractionDigits: digits, maximumFractionDigits: 2 });
  }
}
