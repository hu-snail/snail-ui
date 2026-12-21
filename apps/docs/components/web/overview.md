---
aside: false
---

# 组件总览（Web 端）

Web 端组件一览：搜索、分类筛选，点击组件进入其文档页（API / Token / 示例 / AI patch boundary）。

<WebOverview />

## 说明

总览页数据从 doc-pages 契约模块派生（`.vitepress/utils/web-overview-data.ts`）：分类归属与 `/components/web/` 侧边栏分组同源维护，双语名称与一句话描述取自各组件文档页的 `title` / `description` —— 文档改了描述，总览自动跟随。
