import { Directive, ElementRef, forwardRef, HostListener, inject } from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { formatBRLInput, maskBRLText, parseBRLInput } from '../core/currency-mask';

/**
 * BRL currency mask for money inputs. Usage:
 * <input appMoeda inputmode="numeric" name="valor" [(ngModel)]="form.valor">
 * The ngModel value stays a number; the field shows "1.234,56".
 */
@Directive({
  selector: 'input[appMoeda]', standalone: true,
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => CurrencyMaskDirective),
    multi: true,
  }],
})
export class CurrencyMaskDirective implements ControlValueAccessor {
  private readonly el = inject(ElementRef<HTMLInputElement>);
  private onChange: (value: number) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: number | null): void {
    this.el.nativeElement.value = formatBRLInput(value);
  }
  registerOnChange(fn: (value: number) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(disabled: boolean): void { this.el.nativeElement.disabled = disabled; }

  @HostListener('input')
  onInput(): void {
    const input = this.el.nativeElement;
    input.value = maskBRLText(input.value);
    this.onChange(parseBRLInput(input.value));
  }
  @HostListener('blur')
  onBlur(): void { this.onTouched(); }
}
