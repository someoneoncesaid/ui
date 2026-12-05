---
title: 中后台演示
order: 2
---

# 项目管理工作台

使用 `vercel-ui-theme` 包入口提供的组件搭建的中后台项目，组件样式也通过包的 `components.css` 入口加载。布局使用组件库的 AppShell、Panel、Grid、Stack、Table 等默认组件，不包含 demo 专属 CSS 或样式覆盖。支持项目搜索、状态与团队筛选、截止日期排序、分页、批量选择、CSV 导出、新建与编辑、删除确认，以及团队和工作区视图。

数据仅保存在当前浏览器中，不连接服务端。工作区偏好也会保存在当前浏览器，可在设置中重置项目数据。

<code src="../src/admin-demo.tsx" iframe="true" height="900"></code>
