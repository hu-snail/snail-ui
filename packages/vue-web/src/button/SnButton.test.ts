/**
 * SnButton unit tests — web-end primary button (AUI-CORE-001 / AUI-WEB-001).
 *
 * Tests cover behavior, not implementation detail (AGENTS.md §46):
 *   - default slot renders
 *   - click emits event
 *   - click suppressed when disabled or loading
 *   - aria attributes set correctly
 *   - classes follow `sn-button--{variant}` / `sn-button--{size}` convention
 *   - `icon` / `iconName` props auto-render an embedded SnIcon
 *   - the `icon` slot overrides `icon` / `iconName` props
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { h, defineComponent } from 'vue';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import SnButton from './SnButton.vue';
import { clearSnIcons, registerSnIcons } from '../icon/sn-icon-registry';

describe('SnButton', () => {
  it('renders default slot content', () => {
    const wrapper = mount(SnButton, { slots: { default: 'Click me' } });
    expect(wrapper.text()).toContain('Click me');
  });

  it('emits click event when clicked', async () => {
    const wrapper = mount(SnButton, { slots: { default: 'Go' } });
    await wrapper.trigger('click');
    expect(wrapper.emitted('click')).toHaveLength(1);
  });

  it('suppresses click when disabled', async () => {
    const wrapper = mount(SnButton, {
      props: { disabled: true },
      slots: { default: 'Off' },
    });
    await wrapper.trigger('click');
    expect(wrapper.emitted('click')).toBeUndefined();
    expect(wrapper.attributes('disabled')).toBeDefined();
  });

  it('suppresses click when loading', async () => {
    const wrapper = mount(SnButton, {
      props: { loading: true },
      slots: { default: 'Wait' },
    });
    await wrapper.trigger('click');
    expect(wrapper.emitted('click')).toBeUndefined();
    expect(wrapper.attributes('aria-busy')).toBe('true');
  });

  it('applies variant class', () => {
    const wrapper = mount(SnButton, {
      props: { type: 'primary' },
      slots: { default: 'P' },
    });
    expect(wrapper.classes()).toContain('sn-button--primary');
  });

  it('applies size class', () => {
    const wrapper = mount(SnButton, {
      props: { size: 'large' },
      slots: { default: 'L' },
    });
    expect(wrapper.classes()).toContain('sn-button--large');
  });

  it('renders block-level when block prop is true', () => {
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

  it('renders custom icon slot when provided', () => {
    const wrapper = mount(SnButton, {
      slots: {
        default: 'Submit',
        icon: '<i data-testid="icon">stub</i>',
      },
    });
    expect(wrapper.find('[data-testid="icon"]').exists()).toBe(true);
  });

  it('uses default spinner when loading and no loading slot', () => {
    const wrapper = mount(SnButton, {
      props: { loading: true },
      slots: { default: 'Wait' },
    });
    expect(wrapper.find('.sn-button__spinner').exists()).toBe(true);
  });

  it('exposes accessible role and aria-label', () => {
    const wrapper = mount(SnButton, {
      props: { ariaLabel: 'Submit form' },
      slots: { default: 'Submit' },
    });
    expect(wrapper.attributes('role')).toBe('button');
    expect(wrapper.attributes('aria-label')).toBe('Submit form');
  });

  describe('icon prop / iconName prop', () => {
    /** Stub icon component — no real SVG, just a `data-testid` marker. */
    const TestIcon = defineComponent({
      name: 'TestIcon',
      props: { size: { default: 16 } },
      render() {
        return h('svg', { 'data-testid': 'embedded-icon', 'data-size': String(this.size) });
      },
    });

    beforeEach(() => {
      clearSnIcons();
    });

    it('renders the icon component when `icon` prop is provided', () => {
      const wrapper = mount(SnButton, {
        props: { icon: TestIcon },
        slots: { default: 'With icon' },
      });
      expect(wrapper.find('[data-testid="embedded-icon"]').exists()).toBe(true);
    });

    it('resolves icon from registry when `iconName` prop is provided', () => {
      registerSnIcons({ TestIcon });
      const wrapper = mount(SnButton, {
        props: { iconName: 'TestIcon' },
        slots: { default: 'Named' },
      });
      expect(wrapper.find('[data-testid="embedded-icon"]').exists()).toBe(true);
    });

    it('falls through to loading spinner when `iconName` is unregistered', () => {
      const wrapper = mount(SnButton, {
        props: { iconName: 'Missing', loading: true },
        slots: { default: 'X' },
      });
      expect(wrapper.find('.sn-button__spinner').exists()).toBe(true);
    });

    it('forwards `iconSize` to the embedded SnIcon', () => {
      const wrapper = mount(SnButton, {
        props: { icon: TestIcon, iconSize: 20 },
        slots: { default: 'S' },
      });
      expect(wrapper.find('[data-size="20"]').exists()).toBe(true);
    });

    it('icon slot overrides icon / iconName props', () => {
      const wrapper = mount(SnButton, {
        props: { icon: TestIcon, iconName: 'TestIcon' },
        slots: {
          default: 'Slot wins',
          icon: '<i data-testid="slot-icon">slot</i>',
        },
      });
      expect(wrapper.find('[data-testid="slot-icon"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="embedded-icon"]').exists()).toBe(false);
    });

    it('honors `circle` for round icon-only buttons', () => {
      const wrapper = mount(SnButton, {
        props: { circle: true, icon: TestIcon },
      });
      expect(wrapper.classes()).toContain('sn-button--circle');
    });

    it('hides icon when showIcon is false', () => {
      const wrapper = mount(SnButton, {
        props: { icon: TestIcon, showIcon: false },
        slots: { default: 'No icon' },
      });
      expect(wrapper.find('[data-testid="embedded-icon"]').exists()).toBe(false);
    });

    it('circle + icon-only does NOT render an empty .sn-button__content span', () => {
      // Regression: a phantom empty <span class="sn-button__content"> would
      // consume the flex `gap: 6px` and shift the icon off-center inside
      // the 32px circle. v-if="$slots.default" guard prevents that.
      const wrapper = mount(SnButton, {
        props: { circle: true, icon: TestIcon },
      });
      expect(wrapper.find('.sn-button__content').exists()).toBe(false);
      expect(wrapper.find('.sn-button__icon').exists()).toBe(true);
      // Icon wrapper itself is a centered flex item (defensive re-assertion).
      expect(wrapper.find('.sn-button__icon').classes()).toContain('sn-button__icon');
    });

    it('circle button has the .sn-button--circle modifier class', () => {
      // happy-dom doesn't compute `display: inline-grid` from <style scoped>;
      // verify via the class hook + readable class list instead.
      const wrapper = mount(SnButton, {
        props: { circle: true, icon: TestIcon },
      });
      expect(wrapper.classes()).toContain('sn-button--circle');
    });

    it('injects --sn-button-color CSS var when color prop is set', () => {
      const wrapper = mount(SnButton, {
        props: { color: '#abcdef' },
        slots: { default: 'X' },
      });
      expect((wrapper.element as HTMLElement).style.getPropertyValue('--sn-button-color')).toBe(
        '#abcdef',
      );
    });

    it('does not inject --sn-button-color when color prop is omitted', () => {
      const wrapper = mount(SnButton, { slots: { default: 'X' } });
      expect((wrapper.element as HTMLElement).style.getPropertyValue('--sn-button-color')).toBe('');
    });

    it('applies icon-right class when iconPlacement is right', () => {
      const wrapper = mount(SnButton, {
        props: { icon: TestIcon, iconPlacement: 'right' },
        slots: { default: 'Right' },
      });
      expect(wrapper.classes()).toContain('sn-button--icon-right');
    });
  });

  /* ── naive-ui `n-button` 1:1 parity ──────────────────────────────────── */

  it('honors `text` variant for transparent look', () => {
    const wrapper = mount(SnButton, {
      props: { text: true },
      slots: { default: 'Text' },
    });
    expect(wrapper.classes()).toContain('sn-button--text');
  });

  it('honors `ghost` variant', () => {
    const wrapper = mount(SnButton, {
      props: { ghost: true, type: 'primary' },
      slots: { default: 'Ghost' },
    });
    expect(wrapper.classes()).toContain('sn-button--ghost');
  });

  it('pairs the `ghost` variant with every semantic type', () => {
    // Regression: ghost paint rules used to cover only primary and error, so
    // ghost + success silently kept the filled look. Every hue must keep its
    // ghost pairing (paint lives in CSS).
    for (const type of ['primary', 'info', 'success', 'warning', 'error'] as const) {
      const wrapper = mount(SnButton, { props: { ghost: true, type }, slots: { default: 'G' } });
      expect(wrapper.classes()).toContain('sn-button--ghost');
      expect(wrapper.classes()).toContain(`sn-button--${type}`);
    }
  });

  it('gives `ghost` + `dashed` a hover tint for every semantic type', () => {
    // Regression: the filled-type hover rules (saturated plate) out-specified
    // the ghost/dashed transparent fill, so ghost+primary hovered into a red
    // plate under red text, while success/info/warning had no hover at all.
    // Each hue must own a same-hue 12% tint hover for both variants, with the
    // double :not chain keeping specificity above the filled hover rules.
    const source = readFileSync(join(process.cwd(), 'src/button/SnButton.vue'), 'utf8');
    const style = (/<style[^>]*>([\s\S]*?)<\/style>/.exec(source)?.[1] ?? '').replace(
      /\/\*[\s\S]*?\*\//g,
      '',
    );
    const hues = ['primary', 'success', 'warning', 'info', 'error'] as const;
    for (const variant of ['ghost', 'dashed'] as const) {
      for (const hue of hues) {
        // Class pairing with a hover rule that actually tints (not the filled plate).
        expect(style).toMatch(
          new RegExp(
            `\\.sn-button--${variant}\\.sn-button--${hue}:hover:not\\(\\.sn-button--disabled\\):not\\(\\.sn-button--loading\\)\\s*\\{[^}]*color-mix`,
          ),
        );
      }
    }
    // Ghost base hover: neutral tint for the un-typed ghost button.
    expect(style).toMatch(/\.sn-button--ghost:hover[^{]*\{[^}]*background-color:/);
  });

  it('paints the filled look for `type="error"`', () => {
    // Regression: the filled base rules targeted `.sn-button--danger`, a class
    // the component never emits (`type="error"` → `sn-button--error`), so the
    // error button rendered as bare text with no background (AUI-DOCS demo).
    const source = readFileSync(join(process.cwd(), 'src/button/SnButton.vue'), 'utf8');
    const style = (/<style[^>]*>([\s\S]*?)<\/style>/.exec(source)?.[1] ?? '').replace(
      /\/\*[\s\S]*?\*\//g,
      '',
    );
    expect(style).toMatch(/\.sn-button--error\s*\{[^}]*background-color:/);
    expect(style).toMatch(/\.sn-button--error:hover/);
    expect(style).not.toContain('.sn-button--danger');
  });

  it('honors `dashed` variant', () => {
    const wrapper = mount(SnButton, {
      props: { dashed: true },
      slots: { default: 'Dashed' },
    });
    expect(wrapper.classes()).toContain('sn-button--dashed');
  });

  it('honors `tertiary` variant', () => {
    const wrapper = mount(SnButton, {
      props: { tertiary: true },
      slots: { default: 'Tertiary' },
    });
    expect(wrapper.classes()).toContain('sn-button--tertiary');
  });

  it('honors `quaternary` variant', () => {
    const wrapper = mount(SnButton, {
      props: { quaternary: true },
      slots: { default: 'Quaternary' },
    });
    expect(wrapper.classes()).toContain('sn-button--quaternary');
  });

  it('honors `strong` modifier', () => {
    const wrapper = mount(SnButton, {
      props: { strong: true, type: 'primary' },
      slots: { default: 'Strong' },
    });
    expect(wrapper.classes()).toContain('sn-button--strong');
  });

  it('forwards attrType to native button type attribute', () => {
    const wrapper = mount(SnButton, {
      props: { attrType: 'submit' },
      slots: { default: 'Submit' },
    });
    expect(wrapper.attributes('type')).toBe('submit');
  });

  it('renders huge size variant', () => {
    const wrapper = mount(SnButton, {
      props: { size: 'huge' },
      slots: { default: 'Huge' },
    });
    expect(wrapper.classes()).toContain('sn-button--huge');
  });

  it('applies inline color when color prop is provided', () => {
    const wrapper = mount(SnButton, {
      props: { color: '#abcdef' },
      slots: { default: 'Colored' },
    });
    expect(wrapper.attributes('style')).toContain('--sn-button-color: #abcdef');
  });

  it('renders as <a> when tag is "a"', () => {
    const wrapper = mount(SnButton, {
      props: { tag: 'a' },
      slots: { default: 'Link' },
    });
    expect(wrapper.element.tagName).toBe('A');
  });

  it('still accepts legacy htmlType alias', () => {
    const wrapper = mount(SnButton, {
      props: { htmlType: 'reset' },
      slots: { default: 'Reset' },
    });
    expect(wrapper.attributes('type')).toBe('reset');
  });

  it('sets tabindex=-1 when focusable=false', () => {
    const wrapper = mount(SnButton, {
      props: { focusable: false },
      slots: { default: 'Unfocusable' },
    });
    expect(wrapper.attributes('tabindex')).toBe('-1');
  });
});
