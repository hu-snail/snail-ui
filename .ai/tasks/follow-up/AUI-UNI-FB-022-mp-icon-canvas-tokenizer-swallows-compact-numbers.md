# AUI-UNI-FB-022 — MP 图标乱码：canvas 光栅化 tokenizer 吞紧凑双点数字（settings → ♂）

- 状态：RESOLVED
- 范围：`packages/uni/src/components/sn-icon/sn-icon-mp-raster.ts`
- 类型：MP 运行时缺陷（§103 立档）

## 现场

用户反馈微信小程序（uni-app x，`apps/uni-demo-x`）图标异常乱码、颜色不对：

- `settings`（齿轮）在所有出现位置渲染成「♂」（圆圈 + 斜箭头）；
- `send`（纸飞机）只剩一条斜线「/」，机身消失；
- 其余图标（check / trash / search / plus / heart / arrow-right / download）全部正常；
- H5（uni-x web 5173）同页面图标全部正常 —— 只有 MP 端异常。

## 根因

`sn-icon-mp-raster.ts` 的 `tokenizePath` 扫描数字时：起始字符匹配 `[0-9.\-+]`，
然后**一次性吞掉整段连续的 `[0-9.]`**，再对整段 `parseFloat`。lucide 路径数据里
大量存在「双点紧凑写法」—— 两个数字共用无分隔符边界：

- `a2 2 0 0 0-2.73.73` = rx=2 ry=2 … x=-2.73 **y=0.73**
- `a.5.5 0 0 0 .937-.024` = rx=**0.5** ry=**0.5** …

整段 `parseFloat("2.73.73")` 只返回 `2.73`，**第二个数被整体丢弃**。后果逐级放大：

1. arc 的末参数（端点）缺失；
2. 解释器 `num()` 继续取下一个 token —— 把**命令字母当坐标**吃掉（`l` 参与
   `cx += num()` → NaN），该命令同时被静默跳过；
3. NaN 级联 + 后续参数整体错位 → 齿轮轮廓塌缩成「圆 + 斜线」（♂），
   纸飞机机身消失只剩 `m21.854 2.147-10.94 10.939` 那条干净的斜线。

受影响图标 = 目录里所有含双点紧凑数字的 path（`.53.53`×5、`.5.5`×5、`.43.25`、
`.22.38`、`2.73.73`、`-2.873.84` 等，settings / send / …）。H5 / uni-x web 不受
影响：inline SVG / SVG data-URL 由浏览器原生解析，不经过这个解释器；MP 真机 /
模拟器因 `<image>` 不解码 SVG data-URL（AUI-MP-003）才走 canvas 光栅化路径。

## 「颜色都是黑色」的澄清

取色链（AUI-UNI-FB-021 修复后的 `$scope` 优先 + 有界重试 + uni-x web
getComputedStyle）本次复查无新失败点：截图中彩色按钮上的 check / search / plus
图标均为正确的白色/蓝色。用户感知的「黑色」来自乱码字形本身落在默认文字色
（近黑）上的观感，不是取色回归。本任务不改取色链。

## 修法

`tokenizePath` 改为**逐数解析**：sticky 正则
`/[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?/y` 在每个位置锚定匹配一个数
（含符号 / 小数 / 指数），`i` 只前进 `match[0].length` —— `2.73.73` 依次产出
`2.73`、`0.73`，不再吞数；杂散符号 / 孤点单步跳过，不无限循环。

## 回归测试（`sn-icon-mp-raster.test.ts`）

1. `tokenizePath` 双点紧凑数字精确断言（settings 段 `a2 2 0 0 0-2.73.73l-.22.38`、
   send 段 `a.5.5 0 0 0 .937-.024`）；
2. **全目录 arity 不变量**：`SN_ICON_CATALOG` 每条 path 的每个命令后随数字个数
   必须是该命令 arity 的非负倍数 —— 任何未来 tokenizer 缺数 / 吞数都会在此爆掉；
3. settings 齿轮绘制几何断言：所有 `ctx.arc` 参数有限、半径 > 0（旧实现下
   arc 收到 NaN）。

## 产物纪律

改 `packages/uni/src` 后重跑完整管线（缺 sync 会导致「改了没生效」——HBuilderX
解析不了 pnpm symlink，demo-x 消费的是 `node_modules/@snui/uni-x` 物理拷贝）：

```bash
pnpm -F @snui/uni-x build        # dist 重新转换
pnpm -F @snui/uni-demo-x sync-uni-x   # 物理化拷贝进 demo-x node_modules
pnpm -F @snui/uni-demo-x check   # 新鲜度契约
```

首次修复时漏跑了 sync-uni-x，用户重编译后 MP 仍是旧字形（settings 仍 ♂）；
补跑 sync（100 components materialized）后需在 HBuilderX **重新运行到微信
开发者工具** 才会生效。demo 产物不嵌入光栅化源码，无需重 gen。

## Follow-up

- `sn-avatar-group.test.ts` 8 个用例在 HEAD 稳定失败（与本次改动无关，该组件
  不引用 sn-icon）—— 已记录，待独立任务排查（怀疑 MP slot 计数 / 测量 stub
  回归，最近一次触碰为 232331e5）。
