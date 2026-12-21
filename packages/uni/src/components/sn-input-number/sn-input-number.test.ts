/**
 * sn-input-number unit tests — uni-end numeric stepper.
 *
 * Behaviour only (AGENTS.md §46): clamping, step snapping, precision,
 * beforeChange veto (sync + async), allowNull, per-button disable flags and
 * the long-press timer teardown. No rpx numbers in assertions.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import SnInputNumber from './sn-input-number.vue';

function mountNumber(props: Record<string, unknown> = {}) {
  return mount(SnInputNumber, { props: { modelValue: 5, min: 0, max: 10, ...props } });
}

/**
 * Mount with a live v-model: emitted updates flow back into `modelValue`,
 * mirroring how a real parent consumes the component.
 */
function mountVModel(props: Record<string, unknown> = {}) {
  let current: number | string = (props.modelValue as number | string) ?? 0;
  const w = mount(SnInputNumber, {
    props: {
      min: 0,
      max: 10,
      ...props,
      modelValue: current,
      'onUpdate:modelValue': (v: number | string) => {
        current = v;
        w.setProps({ modelValue: v });
      },
    },
  });
  return w;
}

const lastValue = (w: ReturnType<typeof mountNumber>): unknown =>
  w.emitted('update:modelValue')?.at(-1)?.[0];

afterEach(() => {
  vi.useRealTimers();
});

describe('sn-input-number', () => {
  describe('structure', () => {
    it('renders the minus / plus buttons and the field', () => {
      const w = mountNumber();
      expect(w.find('.sn-input-number__minus').exists()).toBe(true);
      expect(w.find('.sn-input-number__plus').exists()).toBe(true);
      expect(w.find('.sn-input-number__field').exists()).toBe(true);
    });

    it('hides the field when withoutInput is set', () => {
      const w = mountNumber({ withoutInput: true });
      expect(w.find('.sn-input-number__field').exists()).toBe(false);
      expect(w.find('.sn-input-number__inner').exists()).toBe(false);
      expect(w.classes()).toContain('sn-input-number--without-input');
    });

    it('wraps the field in its own inner segment', () => {
      const w = mountNumber();
      expect(w.find('.sn-input-number__inner .sn-input-number__field').exists()).toBe(true);
    });

    it('separates the three segments with real divider nodes', () => {
      // Pseudo-elements are dropped by the uni-app x CSS transform, so the
      // hairline gaps must stay real nodes in the uni source.
      const w = mountNumber();
      expect(w.findAll('.sn-input-number__action-divider')).toHaveLength(2);
      expect(w.find('.sn-input-number__minus .sn-input-number__action-divider').exists()).toBe(
        true,
      );
      expect(w.find('.sn-input-number__plus .sn-input-number__action-divider').exists()).toBe(true);
    });

    it('applies the theme class', () => {
      expect(mountNumber({ theme: 'outline' }).classes()).toContain('sn-input-number--outline');
      expect(mountNumber({ theme: 'primary' }).classes()).toContain('sn-input-number--primary');
      expect(mountNumber({ theme: 'circle' }).classes()).toContain('sn-input-number--circle');
    });

    it('applies the size preset class and defaults to medium', () => {
      expect(mountNumber().classes()).toContain('sn-input-number--medium');
      for (const size of ['mini', 'tiny', 'small', 'large'] as const) {
        expect(mountNumber({ size }).classes()).toContain(`sn-input-number--${size}`);
      }
    });

    it('paints both action buttons with buttonColor and on-primary glyphs', () => {
      const w = mountNumber({ buttonColor: '#1c64fd' });
      for (const button of ['.sn-input-number__minus', '.sn-input-number__plus']) {
        const style = w.find(button).attributes('style') ?? '';
        expect(style).toContain('background-color: #1c64fd');
        expect(style).toContain('color: var(--sn-mp-color-text-on-primary)');
      }
    });

    it('leaves the action buttons unstyled without buttonColor', () => {
      const w = mountNumber();
      expect(w.find('.sn-input-number__minus').attributes('style')).toBeUndefined();
      expect(w.find('.sn-input-number__plus').attributes('style')).toBeUndefined();
    });

    it('applies the round class', () => {
      expect(mountNumber({ round: true }).classes()).toContain('sn-input-number--round');
    });

    it('shows the model value in the field', () => {
      const field = mountNumber({ modelValue: 7 }).find('.sn-input-number__field');
      expect((field.element as HTMLInputElement).value).toBe('7');
    });

    it('renders the placeholder', () => {
      const field = mountNumber({ modelValue: '', allowNull: true, placeholder: 'qty' }).find(
        '.sn-input-number__field',
      );
      expect(field.attributes('placeholder')).toBe('qty');
    });
  });

  describe('stepping', () => {
    it('emits update:modelValue + change on plus', async () => {
      const w = mountNumber({ modelValue: 5 });
      await w.find('.sn-input-number__plus').trigger('tap');
      await Promise.resolve();
      expect(lastValue(w)).toBe(6);
      expect(w.emitted('change')?.at(-1)).toEqual([{ value: 6 }]);
    });

    it('emits update:modelValue on minus', async () => {
      const w = mountNumber({ modelValue: 5 });
      await w.find('.sn-input-number__minus').trigger('tap');
      await Promise.resolve();
      expect(lastValue(w)).toBe(4);
    });

    it('honours a custom step', async () => {
      const w = mountNumber({ modelValue: 5, step: 0.5, precision: 1 });
      await w.find('.sn-input-number__plus').trigger('tap');
      await Promise.resolve();
      expect(lastValue(w)).toBe(5.5);
    });

    it('clamps at max', async () => {
      const w = mountNumber({ modelValue: 10, max: 10 });
      await w.find('.sn-input-number__plus').trigger('tap');
      await Promise.resolve();
      expect(w.emitted('update:modelValue')).toBeUndefined();
    });

    it('clamps at min', async () => {
      const w = mountNumber({ modelValue: 0, min: 0 });
      await w.find('.sn-input-number__minus').trigger('tap');
      await Promise.resolve();
      expect(w.emitted('update:modelValue')).toBeUndefined();
    });

    it('marks the buttons disabled at the bounds', () => {
      const w = mountNumber({ modelValue: 0, min: 0 });
      expect(w.find('.sn-input-number__minus').attributes('aria-disabled')).toBe('true');
      expect(w.find('.sn-input-number__minus').attributes('tabindex')).toBe('-1');
    });

    it('snaps onto the step grid when stepStrictly is on', async () => {
      const w = mountNumber({ modelValue: 3, min: 0, max: 10, step: 4, stepStrictly: true });
      await w.find('.sn-input-number__plus').trigger('tap');
      await Promise.resolve();
      // 3 + 4 = 7 snaps onto the 0 / 4 / 8 grid → 8.
      expect(lastValue(w)).toBe(8);
    });

    it('keeps the precision digits', async () => {
      const w = mountNumber({ modelValue: 1.234, min: 0, max: 10, precision: 2 });
      await w.find('.sn-input-number__plus').trigger('tap');
      await Promise.resolve();
      expect(lastValue(w)).toBe(2.23);
    });
  });

  describe('disable flags', () => {
    it('blocks everything when disabled', async () => {
      const w = mountNumber({ disabled: true });
      await w.find('.sn-input-number__plus').trigger('tap');
      await w.find('.sn-input-number__minus').trigger('tap');
      await Promise.resolve();
      expect(w.emitted('update:modelValue')).toBeUndefined();
      expect(w.classes()).toContain('sn-input-number--disabled');
    });

    it('blocks only the plus button with disablePlus', async () => {
      const w = mountNumber({ disablePlus: true });
      await w.find('.sn-input-number__plus').trigger('tap');
      await Promise.resolve();
      expect(w.emitted('update:modelValue')).toBeUndefined();
      await w.find('.sn-input-number__minus').trigger('tap');
      await Promise.resolve();
      expect(lastValue(w)).toBe(4);
    });

    it('blocks only the minus button with disableMinus', async () => {
      const w = mountNumber({ disableMinus: true });
      await w.find('.sn-input-number__minus').trigger('tap');
      await Promise.resolve();
      expect(w.emitted('update:modelValue')).toBeUndefined();
    });

    it('blocks the field when disableInput is set', async () => {
      const w = mountNumber({ disableInput: true });
      const field = w.find('.sn-input-number__field');
      expect(field.attributes('disabled')).toBeDefined();
    });
  });

  describe('beforeChange veto', () => {
    it('keeps the value when beforeChange returns false', async () => {
      const beforeChange = vi.fn(() => false);
      const w = mountNumber({ beforeChange });
      await w.find('.sn-input-number__plus').trigger('tap');
      await Promise.resolve();
      expect(beforeChange).toHaveBeenCalledWith(6);
      expect(w.emitted('update:modelValue')).toBeUndefined();
    });

    it('keeps the value when the async beforeChange resolves false', async () => {
      const w = mountNumber({ beforeChange: async () => false });
      await w.find('.sn-input-number__plus').trigger('tap');
      await Promise.resolve();
      await Promise.resolve();
      expect(w.emitted('update:modelValue')).toBeUndefined();
    });

    it('applies the change when beforeChange allows it', async () => {
      const w = mountNumber({ beforeChange: () => true });
      await w.find('.sn-input-number__plus').trigger('tap');
      await Promise.resolve();
      await Promise.resolve();
      expect(lastValue(w)).toBe(6);
    });
  });

  describe('field interaction', () => {
    it('commits the typed value on input', async () => {
      const w = mountNumber({ modelValue: 5 });
      await w.find('.sn-input-number__field').setValue('7');
      await Promise.resolve();
      expect(lastValue(w)).toBe(7);
    });

    it('does not commit out-of-range typing immediately', async () => {
      const w = mountNumber({ modelValue: 5, max: 10 });
      await w.find('.sn-input-number__field').setValue('99');
      await Promise.resolve();
      expect(w.emitted('update:modelValue')).toBeUndefined();
    });

    it('clamps on blur', async () => {
      const w = mountNumber({ modelValue: 5, max: 10 });
      const field = w.find('.sn-input-number__field');
      await field.setValue('99');
      await field.trigger('blur');
      await Promise.resolve();
      await Promise.resolve();
      expect(lastValue(w)).toBe(10);
    });

    it('defers the commit until blur when immediateChange is off', async () => {
      const w = mountNumber({ modelValue: 5, immediateChange: false });
      const field = w.find('.sn-input-number__field');
      await field.setValue('8');
      expect(w.emitted('update:modelValue')).toBeUndefined();
      await field.trigger('blur');
      await Promise.resolve();
      await Promise.resolve();
      expect(lastValue(w)).toBe(8);
    });

    it('emits focus and blur payloads', async () => {
      const w = mountNumber({ modelValue: 5 });
      const field = w.find('.sn-input-number__field');
      await field.trigger('focus');
      await field.trigger('blur');
      expect(w.emitted('focus')?.[0]).toEqual([{ value: 5, height: 0 }]);
      expect(w.emitted('blur')?.[0]).toEqual([{ value: 5 }]);
    });
  });

  describe('allowNull', () => {
    it('keeps an empty value when allowNull is on', async () => {
      const w = mountNumber({ modelValue: 5, allowNull: true });
      await w.find('.sn-input-number__field').setValue('');
      await Promise.resolve();
      expect(lastValue(w)).toBe('');
    });

    it('refuses to clear when allowNull is off', async () => {
      const w = mountNumber({ modelValue: 5, allowNull: false });
      await w.find('.sn-input-number__field').setValue('');
      await Promise.resolve();
      expect(w.emitted('update:modelValue')).toBeUndefined();
    });
  });

  describe('updateOnInit', () => {
    it('emits the corrected value on mount', () => {
      const w = mountNumber({ modelValue: 99, max: 10, updateOnInit: true });
      expect(lastValue(w)).toBe(10);
    });

    it('stays silent when updateOnInit is off', () => {
      const w = mountNumber({ modelValue: 99, max: 10, updateOnInit: false });
      expect(w.emitted('update:modelValue')).toBeUndefined();
    });
  });

  describe('long press', () => {
    it('repeats the step while held and stops on release', async () => {
      vi.useFakeTimers();
      const w = mountNumber({ modelValue: 0, max: 100, longPress: true });
      await w.find('.sn-input-number__plus').trigger('touchstart');
      await vi.advanceTimersByTimeAsync(400);
      const emitted = w.emitted('update:modelValue')?.length ?? 0;
      expect(emitted).toBeGreaterThan(0);
      await w.find('.sn-input-number__plus').trigger('touchend');
      const settled = w.emitted('update:modelValue')?.length ?? 0;
      await vi.advanceTimersByTimeAsync(400);
      expect(w.emitted('update:modelValue')?.length ?? 0).toBe(settled);
    });

    it('clears the repeat timer on unmount', async () => {
      vi.useFakeTimers();
      const clearSpy = vi.spyOn(globalThis, 'clearInterval');
      const w = mountNumber({ modelValue: 0, max: 100, longPress: true });
      await w.find('.sn-input-number__plus').trigger('touchstart');
      await vi.advanceTimersByTimeAsync(200);
      expect(w.emitted('update:modelValue')?.length ?? 0).toBeGreaterThan(0);
      w.unmount();
      expect(clearSpy).toHaveBeenCalled();
      clearSpy.mockRestore();
    });

    it('does not repeat when longPress is off', async () => {
      vi.useFakeTimers();
      const w = mountNumber({ modelValue: 0, max: 100, longPress: false });
      await w.find('.sn-input-number__plus').trigger('touchstart');
      await vi.advanceTimersByTimeAsync(400);
      expect(w.emitted('update:modelValue')).toBeUndefined();
    });

    it('does not add a trailing step when the tap fires after a long-press release', async () => {
      // Regression: the repeat interval steps N times, then the release `@tap`
      // stepped once more — every long press over-shot by exactly one.
      vi.useFakeTimers();
      const w = mountVModel({ modelValue: 0, max: 100, longPress: true });
      await w.find('.sn-input-number__plus').trigger('touchstart');
      await vi.advanceTimersByTimeAsync(400);
      const settled = w.vm.modelValue as number;
      const settledCount = w.emitted('update:modelValue')?.length ?? 0;
      await w.find('.sn-input-number__plus').trigger('touchend');
      await w.find('.sn-input-number__plus').trigger('tap');
      expect(w.vm.modelValue).toBe(settled);
      expect(w.emitted('update:modelValue')?.length ?? 0).toBe(settledCount);
      // A fresh tap after a new press still steps exactly once.
      await w.find('.sn-input-number__plus').trigger('touchstart');
      await w.find('.sn-input-number__plus').trigger('tap');
      expect(w.vm.modelValue).toBe(settled + 1);
    });

    it('pauses the repeat when the held finger moves off the button', async () => {
      // Regression: touch events keep firing on the press-start element after
      // the finger leaves it, so without the move check the stepper counted
      // on while the user was dragging elsewhere (AUI-UNI-FB-018).
      vi.useFakeTimers();
      const w = mountNumber({ modelValue: 0, max: 100, longPress: true });
      const plus = w.find('.sn-input-number__plus');
      await plus.trigger('touchstart', { touches: [{ clientX: 20, clientY: 20 }] });
      await vi.advanceTimersByTimeAsync(240);
      const stepped = w.emitted('update:modelValue')?.length ?? 0;
      expect(stepped).toBeGreaterThan(0);
      // 40px of travel — far past the 8px cancel threshold.
      await plus.trigger('touchmove', { touches: [{ clientX: 60, clientY: 20 }] });
      await vi.advanceTimersByTimeAsync(400);
      expect(w.emitted('update:modelValue')?.length ?? 0).toBe(stepped);
    });

    it('keeps repeating through sub-threshold hold jitter', async () => {
      vi.useFakeTimers();
      const w = mountNumber({ modelValue: 0, max: 100, longPress: true });
      const plus = w.find('.sn-input-number__plus');
      await plus.trigger('touchstart', { touches: [{ clientX: 20, clientY: 20 }] });
      await vi.advanceTimersByTimeAsync(240);
      const stepped = w.emitted('update:modelValue')?.length ?? 0;
      expect(stepped).toBeGreaterThan(0);
      // ~3px of jitter stays inside the 8px threshold.
      await plus.trigger('touchmove', { touches: [{ clientX: 22, clientY: 23 }] });
      await vi.advanceTimersByTimeAsync(240);
      expect(w.emitted('update:modelValue')?.length ?? 0).toBeGreaterThan(stepped);
    });
  });

  /* ── Extended coverage: presentation props, a11y, coercion edges ── */

  describe('presentation props', () => {
    it('passes a string inputWidth through verbatim', () => {
      const w = mountNumber({ inputWidth: '50%' });
      expect(w.find('.sn-input-number__field').attributes('style')).toContain('50%');
    });

    /* Untestable in happy-dom: numeric inputWidth expands to `NNNrpx`, an
     * invalid CSS length that happy-dom's parser drops, so no style attribute
     * survives to assert on. The expansion is verified by review. */

    it('omits the field width when inputWidth is unset', () => {
      const w = mountNumber();
      expect(w.find('.sn-input-number__field').attributes('style')).toBeUndefined();
    });

    it('forwards inputType to the native field', () => {
      expect(mountNumber({ inputType: 'number' }).find('input').attributes('type')).toBe('number');
      expect(mountNumber().find('input').attributes('type')).toBe('digit');
    });

    it('forwards adjustPosition', () => {
      const w = mountNumber({ adjustPosition: false });
      expect(w.find('input').attributes('adjust-position')).toBe('false');
    });

    it('applies customClass and customStyle to the root', () => {
      const w = mountNumber({ customClass: 'qty-x', customStyle: 'margin: 2px;' });
      expect(w.classes()).toContain('qty-x');
      expect(w.attributes('style')).toContain('margin: 2px');
    });

    it('applies the outline-split theme class', () => {
      expect(mountNumber({ theme: 'outline-split' }).classes()).toContain(
        'sn-input-number--outline-split',
      );
    });
  });

  describe('accessibility', () => {
    it('exposes a group role with the disabled state', () => {
      const w = mountNumber({ disabled: true });
      expect(w.attributes('role')).toBe('group');
      expect(w.attributes('aria-disabled')).toBe('true');
      expect(w.find('.sn-input-number__field').attributes('aria-label')).toBe('number input');
    });

    it('labels the stepper buttons for assistive tech', () => {
      const w = mountNumber();
      expect(w.find('.sn-input-number__minus').attributes('aria-label')).toBe('decrease');
      expect(w.find('.sn-input-number__plus').attributes('aria-label')).toBe('increase');
      expect(w.find('.sn-input-number__minus').attributes('role')).toBe('button');
      expect(w.find('.sn-input-number__plus').attributes('role')).toBe('button');
    });

    it('disables the plus button semantics at the max bound', () => {
      const w = mountNumber({ modelValue: 10, max: 10 });
      const plus = w.find('.sn-input-number__plus');
      expect(plus.attributes('aria-disabled')).toBe('true');
      expect(plus.attributes('tabindex')).toBe('-1');
    });

    it('uses the placeholder as the field accessible name', () => {
      const w = mountNumber({ placeholder: '库存' });
      expect(w.find('.sn-input-number__field').attributes('aria-label')).toBe('库存');
    });
  });

  describe('value normalization edges', () => {
    it('clamps below min on mount when updateOnInit is on', () => {
      const w = mountNumber({ modelValue: -5, min: 0 });
      expect(lastValue(w)).toBe(0);
    });

    it('snaps a mount value onto the step grid when stepStrictly is on', () => {
      const w = mountNumber({ modelValue: 3, min: 0, max: 10, step: 2, stepStrictly: true });
      expect(lastValue(w)).toBe(4);
    });

    it('anchors the strict grid at zero and lands inside [min, max]', () => {
      // wd-input-number contract: step 2 → multiples of 2, then strict bounds.
      const below = mountNumber({
        modelValue: 1,
        min: 3,
        max: 15,
        step: 2,
        stepStrictly: true,
      });
      expect(lastValue(below)).toBe(4); // smallest multiple of 2 that is >= 3

      const above = mountNumber({
        modelValue: 17,
        min: 3,
        max: 15,
        step: 2,
        stepStrictly: true,
      });
      expect(lastValue(above)).toBe(14); // largest multiple of 2 that is <= 15
    });

    it('never emits a strict-step value that is not a multiple of step', () => {
      // min 3 / step 2: the old min-anchored grid produced 3 and 5.
      const w = mountNumber({ modelValue: 5, min: 3, max: 15, step: 2, stepStrictly: true });
      expect((lastValue(w) as number) % 2).toBe(0);
    });

    it('disables stepping past the strict grid bounds', () => {
      const low = mountNumber({ modelValue: 4, min: 3, max: 15, step: 2, stepStrictly: true });
      expect(low.find('.sn-input-number__minus').attributes('aria-disabled')).toBe('true');

      const high = mountNumber({ modelValue: 14, min: 3, max: 15, step: 2, stepStrictly: true });
      expect(high.find('.sn-input-number__plus').attributes('aria-disabled')).toBe('true');
    });

    it('honours a string precision prop', async () => {
      const w = mountNumber({ modelValue: 1.234, precision: '2' });
      await w.find('.sn-input-number__plus').trigger('tap');
      await Promise.resolve();
      expect(lastValue(w)).toBe(2.23);
    });

    it('rounds a typed decimal on blur when precision is 0', async () => {
      const w = mountNumber({ modelValue: 5 });
      const field = w.find('.sn-input-number__field');
      await field.setValue('6.6');
      await field.trigger('blur');
      await Promise.resolve();
      await Promise.resolve();
      expect(lastValue(w)).toBe(7);
    });

    it('avoids 0.1 + 0.2 floating-point drift with precision', async () => {
      const w = mountNumber({ modelValue: 0.1, step: 0.2, precision: 1 });
      await w.find('.sn-input-number__plus').trigger('tap');
      await Promise.resolve();
      expect(lastValue(w)).toBe(0.3);
    });

    it('steps down from min after an allowNull clear', async () => {
      const w = mountVModel({ modelValue: 5, min: 2, max: 10, allowNull: true });
      await w.find('.sn-input-number__field').setValue('');
      await Promise.resolve();
      expect(w.props('modelValue')).toBe('');
      await w.find('.sn-input-number__plus').trigger('tap');
      await Promise.resolve();
      // unset state → base falls back to min, then +step
      expect(w.props('modelValue')).toBe(3);
    });

    it('keeps both stepper buttons live from the unset allowNull state', async () => {
      const w = mountVModel({ modelValue: 5, min: 2, max: 10, allowNull: true });
      await w.find('.sn-input-number__field').setValue('');
      await Promise.resolve();
      await w.setProps({ modelValue: '' });
      expect(w.find('.sn-input-number__minus').attributes('aria-disabled')).toBeUndefined();
      expect(w.find('.sn-input-number__plus').attributes('aria-disabled')).toBeUndefined();
      await w.find('.sn-input-number__minus').trigger('tap');
      await Promise.resolve();
      // unset → base min, minus clamps back onto min
      expect(w.props('modelValue')).toBe(2);
    });

    it('does not double-commit when the typed value is committed again on blur', async () => {
      const w = mountVModel({ modelValue: 5 });
      const field = w.find('.sn-input-number__field');
      await field.setValue('7');
      await Promise.resolve();
      const afterInput = w.emitted('update:modelValue')?.length ?? 0;
      await field.trigger('blur');
      await Promise.resolve();
      await Promise.resolve();
      expect(w.emitted('update:modelValue')?.length ?? 0).toBe(afterInput);
    });

    it('shows the raw draft in the field while typing out of range', async () => {
      const w = mountNumber({ modelValue: 5, max: 10 });
      const field = w.find('.sn-input-number__field');
      await field.setValue('99');
      expect((field.element as HTMLInputElement).value).toBe('99');
      await field.trigger('blur');
      await Promise.resolve();
      await Promise.resolve();
      // clamped and re-rendered from the committed model
      expect((w.find('.sn-input-number__field').element as HTMLInputElement).value).toBe('5');
    });

    it('vets the normalized (clamped) value through beforeChange', async () => {
      const beforeChange = vi.fn(() => true);
      const w = mountNumber({ modelValue: 9, max: 10, beforeChange });
      await w.find('.sn-input-number__plus').trigger('tap');
      await Promise.resolve();
      await Promise.resolve();
      expect(beforeChange).toHaveBeenCalledWith(10);
      expect(lastValue(w)).toBe(10);
    });

    it('accumulates rapid taps under v-model', async () => {
      const w = mountVModel({ modelValue: 0, min: 0, max: 10 });
      const plus = w.find('.sn-input-number__plus');
      await plus.trigger('tap');
      await plus.trigger('tap');
      await plus.trigger('tap');
      await Promise.resolve();
      expect(w.emitted('update:modelValue')).toHaveLength(3);
      expect(w.props('modelValue')).toBe(3);
    });
  });

  describe('long press bounds', () => {
    it('stops repeating when the held press reaches max', async () => {
      vi.useFakeTimers();
      const w = mountVModel({ modelValue: 9, min: 0, max: 10, longPress: true });
      await w.find('.sn-input-number__plus').trigger('touchstart');
      await vi.advanceTimersByTimeAsync(600);
      // only the single step to the bound, then the timer self-clears
      const values = (w.emitted('update:modelValue') ?? []).map((e) => e[0]);
      expect(values).toEqual([10]);
      await w.find('.sn-input-number__plus').trigger('touchcancel');
      await vi.advanceTimersByTimeAsync(400);
      expect(w.emitted('update:modelValue')).toHaveLength(1);
    });
  });

  describe('allowNull regression (Number("") === 0)', () => {
    it('does not overwrite a deliberate empty value on mount', () => {
      const w = mount(SnInputNumber, {
        props: { modelValue: '', allowNull: true, min: 2, max: 10 },
      });
      expect(w.emitted('update:modelValue')).toBeUndefined();
    });

    it('does not overwrite the empty value on blur either', async () => {
      const w = mountVModel({ modelValue: '', min: 2, max: 10, allowNull: true });
      await w.find('.sn-input-number__field').trigger('blur');
      await Promise.resolve();
      await Promise.resolve();
      expect(w.emitted('update:modelValue')).toBeUndefined();
      expect(w.props('modelValue')).toBe('');
    });
  });

  describe('roll animation (additive `animation`)', () => {
    const rollLayer = (w: ReturnType<typeof mountNumber>) =>
      w.find('.sn-input-number__roll');

    /** VTU `isVisible` disagrees with happy-dom on hidden inputs — read styles. */
    const fieldDisplay = (w: ReturnType<typeof mountNumber>): string =>
      w.find('.sn-input-number__field').element.getAttribute('style') ?? '';

    const isFieldBlanked = (w: ReturnType<typeof mountNumber>): boolean =>
      w.find('.sn-input-number__field').classes('sn-input-number__field--rolling');

    it('keeps the field static by default', async () => {
      const w = mountVModel({ modelValue: 5, animation: false });
      await w.find('.sn-input-number__plus').trigger('tap');
      await w.vm.$nextTick();
      expect(rollLayer(w).exists()).toBe(false);
      expect(fieldDisplay(w)).not.toContain('display: none');
    });

    it('rolls up when the value increases', async () => {
      vi.useFakeTimers();
      const w = mountVModel({ modelValue: 5, animation: true });
      await w.find('.sn-input-number__plus').trigger('tap');
      await w.vm.$nextTick();
      expect(rollLayer(w).exists()).toBe(true);
      expect(rollLayer(w).attributes('aria-hidden')).toBe('true');
      expect(w.find('.sn-input-number__roll-track--up').exists()).toBe(true);
      const texts = w.findAll('.sn-input-number__roll-text');
      expect(texts.map((t) => t.text())).toEqual(['5', '6']);
      // The field yields its paint to the roll viewport but keeps its slot.
      expect(isFieldBlanked(w)).toBe(true);
      expect(fieldDisplay(w)).not.toContain('display: none');
    });

    it('rolls down when the value decreases', async () => {
      vi.useFakeTimers();
      const w = mountVModel({ modelValue: 5, animation: true });
      await w.find('.sn-input-number__minus').trigger('tap');
      await w.vm.$nextTick();
      expect(w.find('.sn-input-number__roll-track--down').exists()).toBe(true);
      const texts = w.findAll('.sn-input-number__roll-text');
      expect(texts.map((t) => t.text())).toEqual(['4', '5']);
    });

    it('unmounts the roll layer and restores the field when the roll lands', async () => {
      vi.useFakeTimers();
      const w = mountVModel({ modelValue: 5, animation: true });
      await w.find('.sn-input-number__plus').trigger('tap');
      await w.vm.$nextTick();
      expect(rollLayer(w).exists()).toBe(true);
      await vi.advanceTimersByTimeAsync(400);
      expect(rollLayer(w).exists()).toBe(false);
      expect(isFieldBlanked(w)).toBe(false);
      expect(fieldDisplay(w)).not.toContain('display: none');
    });

    it('keeps the field in flow while a roll plays so the stepper does not shrink', async () => {
      vi.useFakeTimers();
      const w = mountVModel({ modelValue: 5, animation: true });
      await w.find('.sn-input-number__plus').trigger('tap');
      await w.vm.$nextTick();
      // Regression: `v-show` hid the field (`display: none`) for the roll, so
      // `__inner` collapsed to its padding and the whole inline-flex root
      // narrowed, then snapped back when the roll landed. The field must stay
      // laid out; only its paint is blanked.
      const field = w.find('.sn-input-number__field');
      expect(field.exists()).toBe(true);
      expect(field.element.getAttribute('style') ?? '').not.toContain('display: none');
      expect(field.classes()).toContain('sn-input-number__field--rolling');
    });

    it('restarts the roll on a mid-roll change instead of stacking timers', async () => {
      vi.useFakeTimers();
      const w = mountVModel({ modelValue: 5, animation: true });
      await w.find('.sn-input-number__plus').trigger('tap');
      await w.vm.$nextTick();
      const firstTrack = w.find('.sn-input-number__roll-track').element;
      // Advance into the first roll, then commit again — the restarted roll
      // must outlive the first roll's original unmount deadline.
      await vi.advanceTimersByTimeAsync(100);
      await w.setProps({ modelValue: 7 });
      await w.vm.$nextTick();
      // A fresh remount key replaces the track node so the CSS animation replays.
      expect(w.find('.sn-input-number__roll-track').element).not.toBe(firstTrack);
      const texts = w.findAll('.sn-input-number__roll-text');
      expect(texts.map((t) => t.text())).toEqual(['6', '7']);
      // t≈350: past the first roll's deadline, so its timer was cleared.
      await vi.advanceTimersByTimeAsync(250);
      expect(rollLayer(w).exists()).toBe(true);
      // t≈550: past the restarted roll's own deadline.
      await vi.advanceTimersByTimeAsync(200);
      expect(rollLayer(w).exists()).toBe(false);
    });

    it('does not roll while the user is typing a draft', async () => {
      vi.useFakeTimers();
      const w = mountVModel({ modelValue: 5, animation: true });
      const field = w.find('.sn-input-number__field');
      await field.setValue('8');
      await w.vm.$nextTick();
      expect(rollLayer(w).exists()).toBe(false);
    });

    it('does not roll for non-numeric values (allowNull unset state)', async () => {
      vi.useFakeTimers();
      const w = mountVModel({ modelValue: 5, animation: true, allowNull: true });
      await w.setProps({ modelValue: '' });
      await w.vm.$nextTick();
      expect(rollLayer(w).exists()).toBe(false);
    });

    it('does not roll when withoutInput hides the field', async () => {
      vi.useFakeTimers();
      const w = mountVModel({ modelValue: 5, animation: true, withoutInput: true });
      await w.setProps({ modelValue: 6 });
      await w.vm.$nextTick();
      expect(rollLayer(w).exists()).toBe(false);
    });

    it('clears the pending roll timer on unmount', async () => {
      vi.useFakeTimers();
      const clearSpy = vi.spyOn(globalThis, 'clearTimeout');
      const w = mountVModel({ modelValue: 5, animation: true });
      await w.find('.sn-input-number__plus').trigger('tap');
      await w.vm.$nextTick();
      w.unmount();
      expect(clearSpy).toHaveBeenCalled();
      clearSpy.mockRestore();
    });
  });

  describe('uni-app x style contract', () => {
    // The uni-app x CSS transform rewrites descendant overrides into a
    // fallback-less `var(--snx-…)` consumed by the segment rule. A fill,
    // glyph color, or corner radius that only exists on another rule
    // therefore renders transparent / square on App / uni-app x web — white
    // +/- buttons next to a gray field (AUI-UNI-FB-018). Each segment must
    // own its base values so the transform can emit `var(--snx-…, <base>)`.
    it('declares the fill, glyph color and corner radius on each segment rule', () => {
      const source = readFileSync(resolve(import.meta.dirname, 'sn-input-number.vue'), 'utf8');
      for (const segment of ['sn-input-number__minus', 'sn-input-number__plus']) {
        const start = source.indexOf(`\n.${segment} {`);
        expect(start, `${segment} base rule must exist`).toBeGreaterThan(-1);
        const rule = source.slice(start, source.indexOf('}', start));
        expect(rule).toContain('background-color: var(--sn-mp-color-background-soft)');
        expect(rule).toContain('color: var(--sn-mp-color-text-secondary)');
        // Themes override the border-radius shorthand, so the base must be
        // declared as the shorthand too — not per-corner longhands.
        expect(rule).toContain('border-radius:');
      }
    });

    it('drops the facing borders in the outline theme so the box stays continuous', () => {
      // The actions carry the full outer border; leaving their facing sides on
      // draws two internal vertical hairlines through the field (visible on
      // MP / App where the action borders are separate boxes).
      const source = readFileSync(resolve(import.meta.dirname, 'sn-input-number.vue'), 'utf8');
      expect(source).toContain(
        '.sn-input-number--outline .sn-input-number__minus {\n  border-right: none;\n}',
      );
      expect(source).toContain(
        '.sn-input-number--outline .sn-input-number__plus {\n  border-left: none;\n}',
      );
    });
  });
});
