/**
 * sn-radio / sn-radio-group unit tests — uni-end radio pair (AUI-MP-009).
 *
 * Behaviour only (AGENTS.md §46): group single-value selection,
 * `allowUncheck`, inheritance from the group, and the blocked states.
 * No rpx numbers in assertions — happy-dom discards lengths it cannot parse.
 */

import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { h, defineComponent, ref } from 'vue';
import SnRadio from './sn-radio.vue';
import SnRadioGroup from './sn-radio-group.vue';

type RadioValue = string | number | boolean | undefined;

/** Mount a group whose default slot holds the given radios. */
function mountGroup(
  groupProps: Record<string, unknown>,
  children: Array<{ value: string | number | boolean; label: string; disabled?: boolean }>,
) {
  const Host = defineComponent({
    setup() {
      const model = ref<RadioValue>(groupProps.modelValue as RadioValue);
      return () =>
        h(
          SnRadioGroup,
          {
            ...groupProps,
            modelValue: model.value,
            'onUpdate:modelValue': (v: RadioValue) => {
              model.value = v;
            },
          },
          () =>
            children.map((child) =>
              h(SnRadio, { value: child.value, disabled: child.disabled }, () => child.label),
            ),
        );
    },
  });
  return mount(Host);
}

describe('sn-radio-group', () => {
  describe('structure', () => {
    it('renders role="radiogroup"', () => {
      expect(mount(SnRadioGroup).attributes('role')).toBe('radiogroup');
    });

    it('applies the vertical direction by default', () => {
      expect(mount(SnRadioGroup).classes()).toContain('sn-radio-group--vertical');
    });

    it('applies the horizontal direction when set', () => {
      expect(mount(SnRadioGroup, { props: { direction: 'horizontal' } }).classes()).toContain(
        'sn-radio-group--horizontal',
      );
    });

    it('renders the default slot', () => {
      const wrapper = mount(SnRadioGroup, {
        slots: { default: '<view data-testid="child">x</view>' },
      });
      expect(wrapper.find('[data-testid="child"]').exists()).toBe(true);
    });
  });

  describe('selection', () => {
    it('emits update:modelValue and change when a radio is tapped', async () => {
      const wrapper = mountGroup({ modelValue: undefined }, [
        { value: 'a', label: 'A' },
        { value: 'b', label: 'B' },
      ]);
      await wrapper.findAllComponents(SnRadio)[1]!.trigger('tap');
      const group = wrapper.findComponent(SnRadioGroup);
      expect(group.emitted('update:modelValue')?.at(-1)).toEqual(['b']);
      expect(group.emitted('change')?.at(-1)).toEqual(['b']);
    });

    it('marks the selected radio checked and the others not', () => {
      const wrapper = mountGroup({ modelValue: 'b' }, [
        { value: 'a', label: 'A' },
        { value: 'b', label: 'B' },
      ]);
      const radios = wrapper.findAllComponents(SnRadio);
      expect(radios[0]!.classes()).not.toContain('sn-radio--checked');
      expect(radios[1]!.classes()).toContain('sn-radio--checked');
      expect(radios[1]!.attributes('aria-checked')).toBe('true');
    });

    it('does not re-emit when tapping the already selected radio', async () => {
      const wrapper = mountGroup({ modelValue: 'a' }, [{ value: 'a', label: 'A' }]);
      await wrapper.findComponent(SnRadio).trigger('tap');
      expect(wrapper.findComponent(SnRadioGroup).emitted('update:modelValue')).toBeUndefined();
    });

    it('clears the selection when allowUncheck is on', async () => {
      const wrapper = mountGroup({ modelValue: 'a', allowUncheck: true }, [
        { value: 'a', label: 'A' },
      ]);
      await wrapper.findComponent(SnRadio).trigger('tap');
      expect(wrapper.findComponent(SnRadioGroup).emitted('update:modelValue')?.at(-1)).toEqual([
        undefined,
      ]);
    });

    it('supports numeric values', async () => {
      const wrapper = mountGroup({ modelValue: undefined }, [
        { value: 1, label: 'One' },
        { value: 2, label: 'Two' },
      ]);
      await wrapper.findAllComponents(SnRadio)[1]!.trigger('tap');
      expect(wrapper.findComponent(SnRadioGroup).emitted('update:modelValue')?.at(-1)).toEqual([2]);
    });

    it('exposes select / isChecked for imperative use', () => {
      const wrapper = mount(SnRadioGroup, { props: { modelValue: 'a' } });
      const vm = wrapper.vm as unknown as {
        select: (v: string) => void;
        isChecked: (v: string) => boolean;
      };
      expect(vm.isChecked('a')).toBe(true);
      expect(vm.isChecked('b')).toBe(false);
      vm.select('b');
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['b']);
    });
  });

  describe('disabled / readonly', () => {
    it('applies the group disabled class', () => {
      expect(mount(SnRadioGroup, { props: { disabled: true } }).classes()).toContain(
        'sn-radio-group--disabled',
      );
    });

    it('blocks every child when the group is disabled', async () => {
      const wrapper = mountGroup({ modelValue: undefined, disabled: true }, [
        { value: 'a', label: 'A' },
      ]);
      const radio = wrapper.findComponent(SnRadio);
      expect(radio.classes()).toContain('sn-radio--disabled');
      await radio.trigger('tap');
      expect(wrapper.findComponent(SnRadioGroup).emitted('update:modelValue')).toBeUndefined();
    });

    it('blocks every child when the group is readonly', async () => {
      const wrapper = mountGroup({ modelValue: undefined, readonly: true }, [
        { value: 'a', label: 'A' },
      ]);
      const radio = wrapper.findComponent(SnRadio);
      expect(radio.classes()).toContain('sn-radio--readonly');
      await radio.trigger('tap');
      expect(wrapper.findComponent(SnRadioGroup).emitted('update:modelValue')).toBeUndefined();
    });

    it('blocks select() while disabled', () => {
      const wrapper = mount(SnRadioGroup, { props: { disabled: true } });
      const vm = wrapper.vm as unknown as { select: (v: string) => void };
      vm.select('a');
      expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    });
  });

  describe('inheritance', () => {
    it('inherits type from the group', () => {
      const wrapper = mountGroup({ modelValue: undefined, type: 'button' }, [
        { value: 'a', label: 'A' },
      ]);
      expect(wrapper.findComponent(SnRadio).classes()).toContain('sn-radio--button');
    });

    it('lets a child override the group type', () => {
      const Host = defineComponent({
        setup() {
          return () =>
            h(SnRadioGroup, { modelValue: undefined, type: 'button' }, () =>
              h(SnRadio, { value: 'a', type: 'square' }, () => 'A'),
            );
        },
      });
      expect(mount(Host).findComponent(SnRadio).classes()).toContain('sn-radio--square');
    });

    it('inherits placement and direction from the group', () => {
      const wrapper = mountGroup(
        { modelValue: undefined, placement: 'right', direction: 'horizontal' },
        [{ value: 'a', label: 'A' }],
      );
      const radio = wrapper.findComponent(SnRadio);
      expect(radio.classes()).toContain('sn-radio--placement-right');
      expect(radio.classes()).toContain('sn-radio--horizontal');
    });

    it('inherits checkedColor / uncheckedColor from the group', () => {
      const wrapper = mountGroup({ modelValue: 'a', checkedColor: 'rgb(9, 9, 9)' }, [
        { value: 'a', label: 'A' },
      ]);
      expect(
        wrapper.findComponent(SnRadio).find('.sn-radio__marker').attributes('style'),
      ).toContain('rgb(9, 9, 9)');
    });
  });

  describe('forwarding', () => {
    it('forwards customClass / customStyle', () => {
      const wrapper = mount(SnRadioGroup, {
        props: { customClass: 'my-group', customStyle: 'gap: 6px;' },
      });
      expect(wrapper.classes()).toContain('my-group');
      expect(wrapper.attributes('style')).toContain('gap: 6px');
    });
  });
});

describe('sn-radio', () => {
  describe('structure', () => {
    it('renders the label slot', () => {
      const wrapper = mount(SnRadio, { slots: { default: 'Option' } });
      expect(wrapper.text()).toContain('Option');
    });

    it('renders role="radio" and aria-checked', () => {
      const wrapper = mount(SnRadio);
      expect(wrapper.attributes('role')).toBe('radio');
      expect(wrapper.attributes('aria-checked')).toBe('false');
    });

    it('defaults to the circle shape and left placement', () => {
      const wrapper = mount(SnRadio);
      expect(wrapper.classes()).toContain('sn-radio--circle');
      expect(wrapper.classes()).toContain('sn-radio--placement-left');
    });

    it('renders every shape preset', () => {
      for (const type of ['circle', 'dot', 'square', 'button'] as const) {
        expect(mount(SnRadio, { props: { type } }).classes()).toContain(`sn-radio--${type}`);
      }
    });

    it('renders the marker on the right when placement="right"', () => {
      expect(mount(SnRadio, { props: { placement: 'right' } }).classes()).toContain(
        'sn-radio--placement-right',
      );
    });

    it('does not render the inner dot while unchecked', () => {
      expect(mount(SnRadio).find('.sn-radio__dot').exists()).toBe(false);
    });

    it('renders the inner dot while checked inside a group', () => {
      const wrapper = mountGroup({ modelValue: 'a' }, [{ value: 'a', label: 'A' }]);
      expect(wrapper.findComponent(SnRadio).find('.sn-radio__dot').exists()).toBe(true);
    });

    it('binds the filled-plate modifier on the checked option marker only', () => {
      /* The checked plate (and the doodle-skin override of it) keys off this
       * marker-level class instead of a 3-level `.skin .checked .marker`
       * descendant selector (§116.2 — App cannot express those). */
      const wrapper = mountGroup({ modelValue: 'a' }, [
        { value: 'a', label: 'A' },
        { value: 'b', label: 'B' },
      ]);
      const markers = wrapper.findAll('.sn-radio__marker');
      expect(markers).toHaveLength(2);
      expect(markers[0]!.classes()).toContain('sn-radio__marker--checked');
      expect(markers[1]!.classes()).not.toContain('sn-radio__marker--checked');
    });
  });

  describe('blocked states', () => {
    it('applies the disabled class and blocks the tap', async () => {
      const wrapper = mount(SnRadio, { props: { disabled: true } });
      expect(wrapper.classes()).toContain('sn-radio--disabled');
      expect(wrapper.attributes('aria-disabled')).toBe('true');
      expect(wrapper.attributes('tabindex')).toBe('-1');
      await wrapper.trigger('tap');
      expect(wrapper.emitted('change')).toBeUndefined();
    });

    it('applies the readonly class and blocks the tap', async () => {
      const wrapper = mount(SnRadio, { props: { readonly: true } });
      expect(wrapper.classes()).toContain('sn-radio--readonly');
      expect(wrapper.attributes('aria-readonly')).toBe('true');
      await wrapper.trigger('tap');
      expect(wrapper.emitted('change')).toBeUndefined();
    });
  });

  describe('events + forwarding', () => {
    it('emits change with its own value inside a group', async () => {
      const wrapper = mountGroup({ modelValue: undefined }, [{ value: 'x', label: 'X' }]);
      await wrapper.findComponent(SnRadio).trigger('tap');
      expect(wrapper.findComponent(SnRadio).emitted('change')?.at(-1)).toEqual(['x']);
    });

    it('renders no inline marker style when no color override is given', () => {
      const wrapper = mountGroup({ modelValue: 'a' }, [{ value: 'a', label: 'A' }]);
      expect(
        wrapper.findComponent(SnRadio).find('.sn-radio__marker').attributes('style'),
      ).toBeUndefined();
    });

    it('applies checkedColor inline when a child passes its own color', () => {
      const Host = defineComponent({
        setup() {
          return () =>
            h(SnRadioGroup, { modelValue: 'a' }, () =>
              h(SnRadio, { value: 'a', checkedColor: 'rgb(7, 7, 7)' }, () => 'A'),
            );
        },
      });
      expect(
        mount(Host).findComponent(SnRadio).find('.sn-radio__marker').attributes('style'),
      ).toContain('rgb(7, 7, 7)');
    });

    it('forwards customLabelClass / customClass / customStyle', () => {
      const wrapper = mount(SnRadio, {
        props: {
          customLabelClass: 'my-label',
          customClass: 'my-radio',
          customStyle: 'margin: 4px;',
        },
        slots: { default: 'Label' },
      });
      expect(wrapper.find('.sn-radio__label').classes()).toContain('my-label');
      expect(wrapper.classes()).toContain('my-radio');
      expect(wrapper.attributes('style')).toContain('margin: 4px');
    });
  });

  /* ── Extended coverage: standalone tap, inheritance edges, a11y details ── */

  it('still emits change when tapped outside any group', async () => {
    const wrapper = mount(SnRadio, { props: { value: 'solo' }, slots: { default: 'Solo' } });
    await wrapper.trigger('tap');
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['solo']);
    expect(wrapper.attributes('aria-checked')).toBe('false');
  });

  it('marks the wrapper data component and shape', () => {
    const wrapper = mount(SnRadio, { props: { type: 'dot' } });
    expect(wrapper.attributes('data-snui-component')).toBe('radio');
    expect(wrapper.attributes('data-type')).toBe('dot');
  });

  it('keeps the radio in the tab order while interactive', () => {
    expect(mount(SnRadio).attributes('tabindex')).toBe('0');
  });

  it('carries the button shape state on the chip paint, not an inner dot', () => {
    const wrapper = mountGroup({ modelValue: 'a', type: 'button' }, [{ value: 'a', label: 'A' }]);
    const radio = wrapper.findComponent(SnRadio);
    expect(radio.find('.sn-radio__marker').exists()).toBe(false);
    expect(radio.classes()).toContain('sn-radio--checked');
  });

  it('shows the corner fold on the button chip while checked', () => {
    const wrapper = mountGroup({ modelValue: 'a', type: 'button' }, [{ value: 'a', label: 'A' }]);
    expect(wrapper.find('.sn-radio__tick--top-right').exists()).toBe(true);
  });

  it('renders no chip fold while unchecked', () => {
    const wrapper = mountGroup({ modelValue: 'b', type: 'button' }, [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ]);
    const unchecked = wrapper.findAllComponents(SnRadio)[0]!;
    expect(unchecked.find('.sn-radio__tick').exists()).toBe(false);
  });

  it('moves the chip fold to the top-left for tickStyle="rounded"', () => {
    const wrapper = mountGroup({ modelValue: 'a', type: 'button', tickStyle: 'rounded' }, [
      { value: 'a', label: 'A' },
    ]);
    expect(wrapper.find('.sn-radio__tick--top-left').exists()).toBe(true);
    expect(wrapper.find('.sn-radio__tick--top-right').exists()).toBe(false);
  });

  it('tickStyle="none" renders the checked chip without any fold', () => {
    const wrapper = mountGroup({ modelValue: 'a', type: 'button', tickStyle: 'none' }, [
      { value: 'a', label: 'A' },
    ]);
    expect(wrapper.find('.sn-radio__tick').exists()).toBe(false);
    expect(wrapper.find('.sn-radio').classes()).toContain('sn-radio--checked');
  });

  it('tickStyle="none" renders the checked card without any fold', () => {
    const wrapper = mountGroup({ modelValue: 'a', variant: 'card', tickStyle: 'none' }, [
      { value: 'a', label: 'A' },
    ]);
    expect(wrapper.find('.sn-radio__tick').exists()).toBe(false);
  });

  it('card copy reserves room for the corner fold on the base state', () => {
    for (const modelValue of [undefined, 'a'] as const) {
      const wrapper = mountGroup({ modelValue, variant: 'card' }, [{ value: 'a', label: 'A' }]);
      expect(wrapper.find('.sn-radio__card--clear-right').exists()).toBe(true);
    }
  });

  it('card fold clearance follows the placement, and none drops it', () => {
    const topLeft = mountGroup({ variant: 'card', indicatorPlacement: 'top-left' }, [
      { value: 'a', label: 'A' },
    ]);
    expect(topLeft.find('.sn-radio__card--clear-left').exists()).toBe(true);
    const plain = mountGroup({ variant: 'card', tickStyle: 'none' }, [{ value: 'a', label: 'A' }]);
    expect(plain.find('[class*="sn-radio__card--clear"]').exists()).toBe(false);
  });

  it('keeps the chip width stable between checked and unchecked', () => {
    // The fold-clearing padding must live on the base chip, not on the
    // checked modifier, or the chip grows when selected.
    const unchecked = mountGroup({ modelValue: undefined, type: 'button' }, [
      { value: 'a', label: 'A' },
    ]);
    const checked = mountGroup({ modelValue: 'a', type: 'button' }, [{ value: 'a', label: 'A' }]);
    const uncheckedPad = getComputedStyle(unchecked.find('.sn-radio--button').element).padding;
    const checkedPad = getComputedStyle(checked.find('.sn-radio--button').element).padding;
    expect(checkedPad).toBe(uncheckedPad);
  });

  it('applies the group uncheckedColor to an unselected child marker', () => {
    const wrapper = mountGroup({ modelValue: 'b', uncheckedColor: 'rgb(5, 6, 7)' }, [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ]);
    expect(
      wrapper.findAllComponents(SnRadio)[0]!.find('.sn-radio__marker').attributes('style'),
    ).toContain('border-color: rgb(5, 6, 7)');
  });

  it('lets a child stay disabled while the group is enabled', () => {
    const wrapper = mountGroup({ modelValue: undefined }, [
      { value: 'a', label: 'A', disabled: true },
      { value: 'b', label: 'B' },
    ]);
    const radios = wrapper.findAllComponents(SnRadio);
    expect(radios[0]!.classes()).toContain('sn-radio--disabled');
    expect(radios[1]!.classes()).not.toContain('sn-radio--disabled');
    expect(radios[0]!.attributes('tabindex')).toBe('-1');
    expect(radios[1]!.attributes('tabindex')).toBe('0');
  });

  it('matches boolean values strictly', async () => {
    const wrapper = mountGroup({ modelValue: undefined }, [
      { value: true, label: 'Yes' },
      { value: false, label: 'No' },
    ]);
    await wrapper.findAllComponents(SnRadio)[0]!.trigger('tap');
    const group = wrapper.findComponent(SnRadioGroup);
    expect(group.emitted('update:modelValue')?.at(-1)).toEqual([true]);
    const radios = wrapper.findAllComponents(SnRadio);
    expect(radios[0]!.attributes('aria-checked')).toBe('true');
    expect(radios[1]!.attributes('aria-checked')).toBe('false');
  });

  it('emits change alongside update:modelValue from imperative select', () => {
    const wrapper = mount(SnRadioGroup, { props: { modelValue: 'a' } });
    const vm = wrapper.vm as unknown as { select: (v: string) => void };
    vm.select('b');
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['b']);
  });

  it('blocks imperative select while readonly', () => {
    const wrapper = mount(SnRadioGroup, { props: { readonly: true } });
    const vm = wrapper.vm as unknown as { select: (v: string) => void };
    vm.select('a');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('re-selects after an allowUncheck clear', async () => {
    const model = ref<RadioValue>('a');
    const Host = defineComponent({
      setup() {
        return () =>
          h(
            SnRadioGroup,
            {
              modelValue: model.value,
              allowUncheck: true,
              'onUpdate:modelValue': (v: RadioValue) => {
                model.value = v;
              },
            },
            () => [h(SnRadio, { value: 'a' }, () => 'A')],
          );
      },
    });
    const wrapper = mount(Host);
    const radio = wrapper.findComponent(SnRadio);
    await radio.trigger('tap');
    expect(model.value).toBeUndefined();
    await radio.trigger('tap');
    expect(model.value).toBe('a');
  });
});

/** AUI additive surface — variant / indicator placement / checked paint. */
describe('sn-radio additive variants', () => {
  /** Minimal group host so a child can resolve group-level props. */
  function mountInGroup(groupProps: Record<string, unknown>, radioProps: Record<string, unknown>) {
    const Host = defineComponent({
      setup() {
        return () =>
          h(SnRadioGroup, { modelValue: 'a', ...groupProps }, () => [
            h(SnRadio, { value: 'a', ...radioProps }, () => 'A'),
          ]);
      },
    });
    return mount(Host);
  }

  it('defaults to the legacy marker with no variant classes', () => {
    const wrapper = mount(SnRadio, { props: { value: 'a' }, slots: { default: () => 'A' } });
    expect(wrapper.classes()).toContain('sn-radio--variant-default');
    expect(wrapper.classes()).toContain('sn-radio--indicator-leading');
    expect(wrapper.find('.sn-radio__marker').exists()).toBe(true);
  });

  it('card variant shows the corner tick and paints border + fill', () => {
    const wrapper = mountInGroup({ variant: 'card' }, {});
    const radio = wrapper.find('.sn-radio');
    expect(radio.classes()).toContain('sn-radio--variant-card');
    expect(radio.classes()).toContain('sn-radio--checked-border');
    expect(radio.classes()).toContain('sn-radio--checked-fill');
    expect(radio.find('.sn-radio__marker').exists()).toBe(false);
    expect(radio.find('.sn-radio__tick--top-right').exists()).toBe(true);
  });

  it('checkedStyle="border" omits the fill class', () => {
    const wrapper = mountInGroup({ checkedStyle: 'border' }, { variant: 'card' });
    const radio = wrapper.find('.sn-radio');
    expect(radio.classes()).toContain('sn-radio--checked-border');
    expect(radio.classes()).not.toContain('sn-radio--checked-fill');
  });

  it('indicatorPlacement="bottom-right" relocates the tick', () => {
    const wrapper = mountInGroup({ indicatorPlacement: 'bottom-right' }, { variant: 'card' });
    expect(wrapper.find('.sn-radio__tick--bottom-right').exists()).toBe(true);
  });

  it('indicatorPlacement="top-left" places the fold in the top-left corner', () => {
    const wrapper = mountInGroup({ indicatorPlacement: 'top-left' }, { variant: 'card' });
    expect(wrapper.find('.sn-radio__tick--top-left').exists()).toBe(true);
    expect(wrapper.find('.sn-radio__tick--top-right').exists()).toBe(false);
  });

  it('every corner fold keeps the check glyph inside the fold (no clipping)', () => {
    for (const placement of ['top-left', 'top-right', 'bottom-right'] as const) {
      const wrapper = mountInGroup({ variant: 'card', indicatorPlacement: placement }, {});
      const tick = wrapper.find('.sn-radio__tick');
      expect(tick.classes()).toContain(`sn-radio__tick--${placement}`);
      expect(tick.find('.sn-icon').exists()).toBe(true);
    }
  });

  it('tickStyle defaults to the sharp fold, and "rounded" replaces it', () => {
    const sharp = mountInGroup({ variant: 'card' }, {});
    expect(sharp.find('.sn-radio').classes()).toContain('sn-radio--tick-sharp');
    const rounded = mountInGroup({ variant: 'card', tickStyle: 'rounded' }, {});
    expect(rounded.find('.sn-radio').classes()).toContain('sn-radio--tick-rounded');
    expect(rounded.find('.sn-radio').classes()).not.toContain('sn-radio--tick-sharp');
  });

  it('a child tickStyle overrides the group tickStyle', () => {
    const wrapper = mountInGroup({ variant: 'card', tickStyle: 'rounded' }, { tickStyle: 'sharp' });
    expect(wrapper.find('.sn-radio').classes()).toContain('sn-radio--tick-sharp');
  });

  it('indicatorPlacement="none" renders no marker and no tick', () => {
    const wrapper = mountInGroup({ indicatorPlacement: 'none' }, { variant: 'card' });
    expect(wrapper.find('.sn-radio__marker').exists()).toBe(false);
    expect(wrapper.find('.sn-radio__tick').exists()).toBe(false);
  });

  it('legacy placement="right" maps to a trailing indicator', () => {
    const wrapper = mountInGroup({ placement: 'right' }, {});
    expect(wrapper.find('.sn-radio').classes()).toContain('sn-radio--indicator-trailing');
  });

  it('card variant wraps the default label when no card slot is given', () => {
    const wrapper = mountInGroup({ variant: 'card' }, {});
    expect(wrapper.find('.sn-radio__card').exists()).toBe(true);
    // No `card` slot supplied → the default label renders inside the card body.
    expect(wrapper.find('.sn-radio__card .sn-radio__label').exists()).toBe(true);
  });
});

/** AUI additive — markerShape="check" is also available in the basic variant. */
describe('sn-radio basic variant check marker', () => {
  function mountInGroup(groupProps: Record<string, unknown>, radioProps: Record<string, unknown>) {
    const Host = defineComponent({
      setup() {
        return () =>
          h(SnRadioGroup, { modelValue: 'a', ...groupProps }, () => [
            h(SnRadio, { value: 'a', ...radioProps }, () => 'A'),
          ]);
      },
    });
    return mount(Host);
  }

  it('markerShape="check" renders the dot as a check glyph when checked', () => {
    const wrapper = mountInGroup({}, { markerShape: 'check' });
    const radio = wrapper.find('.sn-radio');
    expect(radio.classes()).toContain('sn-radio--marker-check');
    expect(wrapper.find('.sn-radio__dot--check').exists()).toBe(true);
    expect(wrapper.find('.sn-radio__tick').exists()).toBe(false);
  });

  it('card + trailing derives the check glyph without markerShape="check"', () => {
    const wrapper = mountInGroup({ variant: 'card', indicatorPlacement: 'trailing' }, {});
    expect(wrapper.find('.sn-radio__dot--check').exists()).toBe(true);
  });

  it('markerShape="inverted" keeps the knob dot on card trailing', () => {
    const wrapper = mountInGroup(
      { variant: 'card', indicatorPlacement: 'trailing' },
      { markerShape: 'inverted' },
    );
    expect(wrapper.find('.sn-radio__dot--check').exists()).toBe(false);
  });
});

/** AUI additive — the `#icon` slot replaces the built-in ring/dot indicator. */
describe('sn-radio icon slot', () => {
  function mountWithIconSlot() {
    const Host = defineComponent({
      setup() {
        return () =>
          h(SnRadioGroup, { modelValue: 'a' }, () => [
            h(SnRadio, { value: 'a' }, {
              default: () => 'A',
              icon: () => h('view', { 'data-testid': 'icon-slot' }, '★'),
            }),
          ]);
      },
    });
    return mount(Host);
  }

  it('icon slot replaces the built-in marker instead of appending to it', () => {
    const wrapper = mountWithIconSlot();
    expect(wrapper.find('.sn-radio__marker').exists()).toBe(false);
    expect(wrapper.find('[data-testid="icon-slot"]').exists()).toBe(true);
  });

  it('keeps the built-in marker when no icon slot is given', () => {
    const wrapper = mountGroup({ modelValue: 'a' }, [{ value: 'a', label: 'A' }]);
    expect(wrapper.find('.sn-radio__marker').exists()).toBe(true);
  });
});
