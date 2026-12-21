# sn-input-number：outline 主题内部多出两条竖线（2026-11-29）

Type: gotcha · rule

**坑**（微信小程序 uni-demo-x 计数器页，outline 主题 / 动画 demo）:
outline 主题的计数器在减号-字段、字段-加号两处出现贯穿内外的竖直细线，
字段看起来被切成独立小盒；视觉上控制器的宽高也比 default / primary 偏大。

**根因**:
`outline` 主题把完整 `border` 加在两个 `__action` 段上，再给 `__inner` 补
上下边框，以达到「一圈连续外框」。但两个 action 的**相对侧边**（minus 的
right、plus 的 left）仍然是 2rpx 实线，正好落在字段两侧；分隔线节点虽然
`display: none`，这两条 action 自身的边框仍会画出来。uni-app x 的每个段
都是独立 border box，视觉上更明显。

**修法**（`sn-input-number.vue` 样式段）:
隐藏主题分隔线后，同时去掉 action 相对侧边：

```css
.sn-input-number--outline .sn-input-number__minus { border-right: none; }
.sn-input-number--outline .sn-input-number__plus  { border-left: none; }
```

`without-input + outline` 的旧特例（plus 去左边框）随之冗余，已删除。
回归测试：`sn-input-number.test.ts` 的
「drops the facing borders in the outline theme so the box stays continuous」。

**教训**:
- 「一圈连续外框 + 无内部分隔线」不能只靠隐藏 divider 节点；每个分段自身的
  边框也会参与绘制，必须去掉相对侧边。
- 两个相邻 border box 拼接时，内部边要显式消掉，外部边保留，半径按外角处理。

**验证**:
- `sn-input-number` 单测 80 过（新增 outline 样式契约用例）
- H5 390px 实测：四种主题控件宽高一致（112.3 × 29.1），outline 外框连续、无内部竖线
- uni-x 产物、HBuilderX mp-weixin 产物（11:27）均含
  `--snx-…minus-border-right-style: none` / `--snx-…plus-border-left-style: none`
- 微信模拟器截图：**NOT RUN**（automator 未就绪，需在 HBuilderX 重跑后肉眼确认）
