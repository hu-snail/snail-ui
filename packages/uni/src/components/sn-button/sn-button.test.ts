/**
 * sn-button unit tests — uni-end primary button (AUI-CORE-001 / AUI-UNI-001).
 *
 * Tests run under vitest + happy-dom (not a real uni-app runtime; we're
 * verifying pure Vue SFC behavior). Platform-specific behaviors (touch,
 * safe-area) are documented but not unit-tested here.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import SnButton from './sn-button.vue';
import SnIcon from '../sn-icon/sn-icon.vue';
import { clearSnIcons, registerSnIcons } from '../sn-icon/sn-icon-registry';
import type { IconData } from '../sn-icon/sn-icon.vue';

describe('sn-button', () => {
  it('renders default slot content', () => {
    const wrapper = mount(SnButton, { slots: { default: 'Tap me' } });
    expect(wrapper.text()).toContain('Tap me');
  });

  it('emits click event when tapped', async () => {
    const wrapper = mount(SnButton, { slots: { default: 'Go' } });
    await wrapper.trigger('tap');
    expect(wrapper.emitted('click')).toHaveLength(1);
  });

  it('suppresses tap when disabled', async () => {
    const wrapper = mount(SnButton, {
      props: { disabled: true },
      slots: { default: 'Off' },
    });
    await wrapper.trigger('tap');
    expect(wrapper.emitted('click')).toBeUndefined();
  });

  it('shows spinner when loading', () => {
    const wrapper = mount(SnButton, {
      props: { loading: true },
      slots: { default: 'Wait' },
    });
    expect(wrapper.find('.sn-button__spinner').exists()).toBe(true);
  });

  it('applies variant class', () => {
    const wrapper = mount(SnButton, {
      props: { type: 'danger' },
      slots: { default: 'D' },
    });
    expect(wrapper.classes()).toContain('sn-button--danger');
  });

  it('applies size class', () => {
    const wrapper = mount(SnButton, {
      props: { size: 'large' },
      slots: { default: 'L' },
    });
    expect(wrapper.classes()).toContain('sn-button--large');
  });

  it('exposes block-level when block prop is true', () => {
    const wrapper = mount(SnButton, {
      props: { block: true },
      slots: { default: 'B' },
    });
    expect(wrapper.classes()).toContain('sn-button--block');
  });

  it('uses pill shape when round prop is true', () => {
    const wrapper = mount(SnButton, {
      props: { round: true },
      slots: { default: 'R' },
    });
    expect(wrapper.classes()).toContain('sn-button--round');
  });

  it('exposes accessible aria attributes', () => {
    const wrapper = mount(SnButton, {
      props: { disabled: true },
      slots: { default: 'X' },
    });
    // A uni `view` is not a native button — the role must be explicit (§52).
    expect(wrapper.attributes('role')).toBe('button');
    expect(wrapper.attributes('aria-disabled')).toBe('true');
  });

  describe('iconData / iconName props', () => {
    const TestIcon: IconData = Object.freeze({
      viewBox: '0 0 24 24',
      paths: ['M1 1 L23 23'],
    });

    beforeEach(() => {
      clearSnIcons();
    });

    it('renders the embedded icon when `iconData` prop is provided', () => {
      const wrapper = mount(SnButton, {
        props: { iconData: TestIcon },
        slots: { default: 'With icon' },
      });
      // The embedded sn-icon is rendered via the inner <view class="sn-icon">.
      expect(wrapper.find('.sn-icon').exists()).toBe(true);
    });

    it('resolves icon from registry when `iconName` prop is provided', () => {
      registerSnIcons({ TestIcon });
      const wrapper = mount(SnButton, {
        props: { iconName: 'TestIcon' },
        slots: { default: 'Named' },
      });
      /* String names go through SnIcon's chain (registry → catalog); the
       * registry-registered icon resolves to a rendered SVG. */
      expect(wrapper.find('.sn-icon svg').exists()).toBe(true);
    });

    it('resolves a built-in catalog name through the sn-icon chain', () => {
      /* 'check' ships in the sn-icon built-in catalog — no registry needed. */
      const wrapper = mount(SnButton, {
        props: { iconName: 'check' },
        slots: { default: 'Catalog' },
      });
      expect(wrapper.find('.sn-icon svg').exists()).toBe(true);
    });

    it('renders no svg when `iconName` matches nothing', () => {
      const wrapper = mount(SnButton, {
        props: { iconName: 'Missing' },
        slots: { default: 'X' },
      });
      expect(wrapper.find('.sn-icon svg').exists()).toBe(false);
    });

    it('declares the icon color token per type for the base variant (FB-023)', async () => {
      /* The button must declare the embedded icon's paint token instead of
       * letting the glyph probe CSS inheritance — MP baked-color icons cannot
       * read the cascade when the SelectorQuery bridge dies (AUI-UNI-FB-023).
       * These mirror the `.sn-button--{type}` / variant CSS text colors. */
      const cases: Array<[Record<string, unknown>, string]> = [
        [{ type: 'default' }, 'var(--sn-mp-color-text-primary)'],
        [{ type: 'primary' }, 'var(--sn-mp-color-text-on-primary)'],
        [{ type: 'success' }, 'var(--sn-mp-color-text-on-primary)'],
        [{ type: 'danger' }, 'var(--sn-mp-color-text-on-primary)'],
      ];
      for (const [props, expected] of cases) {
        const wrapper = mount(SnButton, {
          props: { ...props, iconName: 'check' },
          slots: { default: 'x' },
        });
        await nextTick();
        const iconProps = wrapper.findComponent(SnIcon).props('color');
        expect(iconProps, JSON.stringify(props)).toBe(expected);
        wrapper.unmount();
      }
    });

    it('declares the type hue for outline variants (plain / dashed / soft / subtle / text)', async () => {
      const cases: Array<[Record<string, unknown>, string]> = [
        [{ type: 'primary', variant: 'plain' }, 'var(--sn-mp-color-action-primary)'],
        [{ type: 'success', variant: 'plain' }, 'var(--sn-mp-color-feedback-success)'],
        [{ type: 'danger', variant: 'dashed' }, 'var(--sn-mp-color-feedback-danger)'],
        [{ type: 'warning', variant: 'soft' }, 'var(--sn-mp-color-feedback-warning)'],
        [{ type: 'info', variant: 'subtle' }, 'var(--sn-mp-color-feedback-info)'],
        [{ type: 'default', variant: 'text' }, 'var(--sn-mp-color-text-primary)'],
      ];
      for (const [props, expected] of cases) {
        const wrapper = mount(SnButton, {
          props: { ...props, iconName: 'check' },
          slots: { default: 'x' },
        });
        await nextTick();
        const iconProps = wrapper.findComponent(SnIcon).props('color');
        expect(iconProps, JSON.stringify(props)).toBe(expected);
        wrapper.unmount();
      }
    });

    it('forwards the explicit color prop to the icon, overriding the token', async () => {
      const wrapper = mount(SnButton, {
        props: { type: 'primary', color: '#ff0000', iconName: 'check' },
        slots: { default: 'x' },
      });
      await nextTick();
      expect(wrapper.findComponent(SnIcon).props('color')).toBe('#ff0000');
      wrapper.unmount();
    });

    it('icon slot overrides iconData / iconName props', () => {
      const wrapper = mount(SnButton, {
        props: { iconData: TestIcon, iconName: 'TestIcon' },
        slots: {
          default: 'Slot wins',
          icon: '<view data-testid="slot-icon">slot</view>',
        },
      });
      expect(wrapper.find('[data-testid="slot-icon"]').exists()).toBe(true);
    });
  });

  /* ── wot-ui `wd-button` 1:1 parity ────────────────────────────────────── */

  it('applies variant-base by default', () => {
    const wrapper = mount(SnButton, { slots: { default: 'X' } });
    expect(wrapper.classes()).toContain('sn-button--variant-base');
  });

  it('honors variant=plain for transparent look', () => {
    const wrapper = mount(SnButton, {
      props: { variant: 'plain', type: 'primary' },
      slots: { default: 'P' },
    });
    expect(wrapper.classes()).toContain('sn-button--variant-plain');
  });

  it('honors variant=soft for tinted background', () => {
    const wrapper = mount(SnButton, {
      props: { variant: 'soft', type: 'primary' },
      slots: { default: 'S' },
    });
    expect(wrapper.classes()).toContain('sn-button--variant-soft');
  });

  it('pairs plain / soft variants with every semantic type', () => {
    // Regression: plain / soft paint rules used to cover only primary and
    // danger, so variant=plain + type=success silently rendered a filled
    // button. Every hue must keep its variant class (paint lives in CSS).
    for (const variant of ['plain', 'soft'] as const) {
      for (const type of ['primary', 'success', 'info', 'warning', 'danger'] as const) {
        const wrapper = mount(SnButton, { props: { variant, type }, slots: { default: 'X' } });
        expect(wrapper.classes()).toContain(`sn-button--variant-${variant}`);
        expect(wrapper.classes()).toContain(`sn-button--${type}`);
      }
    }
  });

  it('toggles the hairline class on every type', () => {
    // Regression: the hairline class used to be default-type-only, so
    // :hairline="false" could not strip colored types' strokes.
    for (const type of ['default', 'primary', 'success', 'info', 'warning', 'danger'] as const) {
      const on = mount(SnButton, { props: { type }, slots: { default: 'X' } });
      expect(on.classes()).toContain('sn-button--hairline');
      const off = mount(SnButton, { props: { type, hairline: false }, slots: { default: 'X' } });
      expect(off.classes()).not.toContain('sn-button--hairline');
    }
  });

  it('places the icon after the label with iconPlacement=right', () => {
    // web `iconPlacement` parity: left is the default, right flips the flex
    // row (row-reverse) so the glyph (and the loading spinner) follow the
    // label.
    const left = mount(SnButton, { props: { iconName: 'check' }, slots: { default: 'L' } });
    expect(left.classes()).not.toContain('sn-button--icon-right');
    const right = mount(SnButton, {
      props: { iconName: 'check', iconPlacement: 'right' },
      slots: { default: 'R' },
    });
    expect(right.classes()).toContain('sn-button--icon-right');
  });

  it('honors variant=dashed for dashed border', () => {
    const wrapper = mount(SnButton, {
      props: { variant: 'dashed' },
      slots: { default: 'D' },
    });
    expect(wrapper.classes()).toContain('sn-button--variant-dashed');
  });

  it('honors variant=text for plain text button', () => {
    const wrapper = mount(SnButton, {
      props: { variant: 'text' },
      slots: { default: 'T' },
    });
    expect(wrapper.classes()).toContain('sn-button--variant-text');
  });

  it('honors variant=subtle for light-gray background', () => {
    const wrapper = mount(SnButton, {
      props: { variant: 'subtle' },
      slots: { default: 'S' },
    });
    expect(wrapper.classes()).toContain('sn-button--variant-subtle');
  });

  it('honors cell=hover modifier', () => {
    const wrapper = mount(SnButton, {
      props: { cell: 'hover' },
      slots: { default: 'C' },
    });
    expect(wrapper.classes()).toContain('sn-button--cell-hover');
  });

  it('honors plain boolean prop', () => {
    const wrapper = mount(SnButton, {
      props: { plain: true },
      slots: { default: 'P' },
    });
    expect(wrapper.classes()).toContain('sn-button--plain');
  });

  it('forwards open-type attribute', () => {
    const wrapper = mount(SnButton, {
      props: { openType: 'share' },
      slots: { default: 'Share' },
    });
    expect(wrapper.attributes('open-type')).toBe('share');
  });

  it('forwards form-type attribute when set', () => {
    const wrapper = mount(SnButton, {
      props: { formType: 'submit' },
      slots: { default: 'Submit' },
    });
    expect(wrapper.attributes('form-type')).toBe('submit');
  });

  it('forwards hover-class / hover-start-time / hover-stay-time', () => {
    const wrapper = mount(SnButton, {
      props: { hoverClass: 'custom-press', hoverStartTime: 50, hoverStayTime: 600 },
      slots: { default: 'H' },
    });
    expect(wrapper.attributes('hover-class')).toBe('custom-press');
    expect(wrapper.attributes('hover-start-time')).toBe('50');
    expect(wrapper.attributes('hover-stay-time')).toBe('600');
  });

  it('applies the press class only while touched', () => {
    // §116.2 — App has no :active pseudo, so feedback rides hover-class.
    const wrapper = mount(SnButton, { slots: { default: 'B' } });
    expect(wrapper.attributes('hover-class')).toBe('sn-button--feedback');
    expect(wrapper.classes()).not.toContain('sn-button--feedback');
  });

  it('keeps inert buttons without a press class', () => {
    expect(
      mount(SnButton, { props: { feedback: false }, slots: { default: 'B' } }).attributes(
        'hover-class',
      ),
    ).toBe('none');
    expect(
      mount(SnButton, { props: { disabled: true }, slots: { default: 'B' } }).attributes(
        'hover-class',
      ),
    ).toBe('none');
    expect(
      mount(SnButton, { props: { loading: true }, slots: { default: 'B' } }).attributes(
        'hover-class',
      ),
    ).toBe('none');
  });

  it('presses cell-hover buttons with the background variant', () => {
    const wrapper = mount(SnButton, { props: { cell: 'hover' }, slots: { default: 'C' } });
    expect(wrapper.attributes('hover-class')).toBe('sn-button--cell-pressed');
  });

  it('applies inline bgColor / color when provided', () => {
    const wrapper = mount(SnButton, {
      props: { bgColor: '#abcdef', color: '#123456' },
      slots: { default: 'C' },
    });
    expect(wrapper.attributes('style')).toContain('background-color: #abcdef');
    expect(wrapper.attributes('style')).toContain('color: #123456');
  });

  it('renders the loading spinner through the embedded sn-icon', () => {
    const wrapper = mount(SnButton, {
      props: { loading: true, loadingColor: '#abcdef' },
      slots: { default: 'L' },
    });
    const icon = wrapper.find('.sn-button__spinner .sn-icon svg');
    expect(icon.exists()).toBe(true);
    /* loadingColor rides SnIcon's color → svg stroke (currentColor pipeline). */
    expect(icon.attributes('stroke')).toBe('#abcdef');
  });

  it('scales the spinner with loading-size (rpx)', () => {
    const wrapper = mount(SnButton, { props: { loading: true, loadingSize: 48 } });
    /* happy-dom discards rpx lengths, so assert the forwarded size prop. */
    expect(wrapper.findComponent({ name: 'SnIcon' }).props('size')).toBe('48rpx');
  });

  it('normalizes an unbound string loading-size ("48") to rpx', () => {
    /* Template attributes deliver numbers as unitless strings; forwarded raw
     * they write `width: 48` — invalid CSS that blew the spinner up to the
     * SVG default intrinsic size. */
    const wrapper = mount(SnButton, { props: { loading: true, loadingSize: '48' } });
    expect(wrapper.findComponent({ name: 'SnIcon' }).props('size')).toBe('48rpx');
  });

  it('lets loading-props size fall through when the flat prop is untouched', () => {
    const wrapper = mount(SnButton, {
      props: { loading: true, loadingProps: { size: 64 } },
    });
    expect(wrapper.findComponent({ name: 'SnIcon' }).props('size')).toBe('64rpx');
  });
  it('forwards customClass to the root', () => {
    const wrapper = mount(SnButton, {
      props: { customClass: 'my-cta' },
      slots: { default: 'X' },
    });
    expect(wrapper.classes()).toContain('my-cta');
  });

  it('forwards ariaLabel', () => {
    const wrapper = mount(SnButton, {
      props: { ariaLabel: 'Submit form' },
      slots: { default: 'X' },
    });
    expect(wrapper.attributes('aria-label')).toBe('Submit form');
  });
});

describe('sn-button (style-object and iconfont API)', () => {
  it('flattens an object customStyle into inline declarations', () => {
    const wrapper = mount(SnButton, {
      props: {
        customStyle: { padding: '4px', margin: '2px' } as unknown as string,
      },
      slots: { default: 'Styled' },
    });
    const style = wrapper.attributes('style') ?? '';
    expect(style).toContain('padding: 4px');
    expect(style).toContain('margin: 2px');
  });

  it('renders the iconfont API icon when no SVG data is available', () => {
    const wrapper = mount(SnButton, {
      props: { icon: 'star', classPrefix: 'wd-icon', cssIcon: false },
      slots: { default: 'Iconfont' },
    });
    const icon = wrapper.findComponent(SnIcon);
    expect(icon.exists()).toBe(true);
    expect(icon.props('name')).toBe('star');
    expect(icon.props('classPrefix')).toBe('wd-icon');
    expect(icon.props('cssIcon')).toBe(false);
  });

  it('auto-fits the icon size to the size preset when iconSize is unset', () => {
    const medium = mount(SnButton, { props: { iconName: 'check' } });
    const small = mount(SnButton, { props: { iconName: 'check', size: 'small' } });
    const large = mount(SnButton, { props: { iconName: 'check', size: 'large' } });
    /* Preset numbers are rpx design values — normalized before hitting sn-icon,
     * whose bare-number box would otherwise render them as px (2× oversized). */
    expect(medium.findComponent({ name: 'SnIcon' }).props('size')).toBe('32rpx');
    expect(small.findComponent({ name: 'SnIcon' }).props('size')).toBe('28rpx');
    expect(large.findComponent({ name: 'SnIcon' }).props('size')).toBe('40rpx');
  });

  it('normalizes a numeric iconSize to rpx and passes unit strings through', () => {
    const numeric = mount(SnButton, { props: { iconName: 'check', iconSize: 20 } });
    const unitless = mount(SnButton, { props: { iconName: 'check', iconSize: '48' } });
    const unit = mount(SnButton, { props: { iconName: 'check', iconSize: '1.5em' } });
    expect(numeric.findComponent({ name: 'SnIcon' }).props('size')).toBe('20rpx');
    expect(unitless.findComponent({ name: 'SnIcon' }).props('size')).toBe('48rpx');
    expect(unit.findComponent({ name: 'SnIcon' }).props('size')).toBe('1.5em');
  });

  it('applies the circle (icon-only) shape classes', () => {
    const wrapper = mount(SnButton, { props: { circle: true, iconName: 'check' } });
    expect(wrapper.classes()).toContain('sn-button--circle');
    expect(wrapper.classes()).toContain('sn-button--round');
  });
});
