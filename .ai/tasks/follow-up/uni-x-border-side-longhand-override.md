# uni-x：border 简写被侧边 longhand 覆盖导致边框缺失（2026-11-29）

Type: gotcha · rule

**坑**（微信小程序 uni-demo-x 计数器页）:
- `primary` 主题的减号按钮左侧边框消失，`round` 叠加后左上圆角被切成直角；
- `outline` 主题动作按钮只有左右边框，上下边框为 0。

**根因**:
uni-x CSS 转换把「后代选择器」压平成容器自定义属性 + 目标规则 longhand：

```css
/* 主题上下文 */ .sn-input-number--primary .sn-input-number__minus { border: 2rpx solid currentColor; }
/* 皮肤上下文 */ .snui-skin-doodle .sn-input-number__minus { border-left: 4rpx solid …; }
```

皮肤规则只为 `border-left-*` 生成目标规则上的 longhand 槽位（fallback `0` / `none` /
`transparent`），并追加在 `border-width/style/color` 之后。CSS 同规则内后写的
longhand 覆盖先写的简写，于是 primary 上下文（只设置 `border-*` 简写变量）在
`--snx-…-border-left-width` 未赋值时解析为 fallback `0`，左边框被抹掉；outline
的 `__action` 同理被 doodle 的 top/bottom 槽位抹掉上下边框。

**修法**:
`packages/uni-x/src/transform/css.ts` 为目标规则的侧边 longhand 生成**三级 fallback 链**：

```css
border-left-width: var(--side-var, var(--full-border-var, 0));
```

- 皮肤激活时 `--side-var` 在祖先节点有值 → 4rpx（保持源码顺序里皮肤后写、优先级更高）；
- 皮肤关闭时回落到主题的 `border-width` 简写变量 → 2rpx（本次修复的 primary 左边框）；
- 都没有时回落 0 / none / transparent（原来的无边框语义）。

这样既不把侧变量写进每个简写上下文（避免根节点变量反向压过祖先皮肤变量），
也不需要按上下文做后处理对账。回归测试见 `transform-css.test.ts`「should fill
border side slots from a full shorthand set by a sibling context」。

**教训**:
- 简化 / 皮肤（skin）叠加时，**简写与 longhand 必须成对处理**；用 fallback 链表达
  源码顺序，比在单个规则里猜上下文稳妥。
- 目标规则里出现 `border-left-*: var(…, 0)` 这类槽位时，fallback 不能只写 0：
  先给侧变量、再给完整 border 简写变量、最后才是无边框初值。
- 不要把上下文变量补写到根节点来「修」侧边：根节点变量会压过祖先皮肤变量，
  反转源码顺序（doodle + primary 会从 4rpx 掉到 2rpx）。

**验证**:
- `@snui/uni-x` vitest 91 过（新增 2 个 border 槽位用例）
- 重编译 `sn-input-number.uvue`：`__minus` 左边框为
  `var(--snx-…__minus-border-left-width, var(--snx-…__minus-border-width, 0))`，
  `__action` 上下边框同构；primary 上下文只保留完整简写变量
- H5 390px 实测：primary + round 左侧圆角边框完整
- 微信模拟器截图：**NOT RUN**（automator 未就绪）
