<div align="center">

# 恶魔轮盘 · 子弹记录

**Buckshot Roulette Shell Tracker**

[English](./README.md) | 中文

[**在线体验**](https://emlp.yilata.cn/) · [**作者博客**](https://blog.yilata.cn/)

为《恶魔轮盘》玩家制作的手机端子弹记录与概率预测工具。

![Vanilla JS](https://img.shields.io/badge/Vanilla-JS-d6b56f)
![Static Site](https://img.shields.io/badge/Static-Site-9b2f27)
![Mobile First](https://img.shields.io/badge/Mobile-First-477a97)
![No Backend](https://img.shields.io/badge/No-Backend-4b4436)
![中文](https://img.shields.io/badge/语言-中文%20%2F%20English-c2a467)

</div>

---

## 项目介绍

这是一个纯静态、无后端的《恶魔轮盘》辅助记录网页。装填子弹后，按顺序记录本局实际打出的实弹或空包弹，页面会根据剩余未知子弹实时计算下一发概率。

同时支持游戏中的两种道具：

- **一次性手机**：揭示从当前待击发子弹开始计算的指定位置。
- **逆转器**：确认后自动反转当前待击发子弹，并同步更新剩余数量或概率。

项目不保存任何数据，刷新页面后会重新开始。

## 功能特性

- 实弹、空包弹分别选择 `0–10` 发，总数限制为 `1–10` 发。
- 实时显示下一发实弹与空包弹概率。
- 子弹顺序可视化，当前待击发子弹高亮显示。
- 支持逐步撤销击发记录和道具操作。
- 支持“下一把”，已有记录时二次确认。
- 一次性手机与逆转器不限使用次数。
- 中英文界面切换，默认中文。
- 手机竖屏优先，兼容 320px 窄屏。
- 本地字体、背景与赞赏码资源，无外部运行时依赖。
- 支持 `prefers-reduced-motion`，照顾减少动态效果的玩家。

## 页面预览

<div align="center">

| 选择装填 | 记录与概率 |
| :---: | :---: |
| ![选择装填](docs/images/setup.png) | ![记录与概率](docs/images/tracker.png) |

</div>

## 道具规则

### 一次性手机

从**当前待击发子弹**开始数，选择要揭示的位置和子弹类型。揭示不会击发子弹，也不会推进顺序，但会改变后续概率计算。

例如当前剩余 3 发，选择“剩余第 2 发”，揭示的是当前子弹的下一发。

### 逆转器

点击逆转器后，只需确认是否逆转：

- 当前子弹已知时，自动在实弹与空包弹之间切换，并同步调整剩余数量。
- 当前子弹未知时，按剩余实弹与空包弹数量更新概率；实际击发时再按记录结果结算。

逆转器只改变当前待击发子弹，不会击发或推进顺序。

## 概率计算

概率基于**剩余未知子弹**计算：

- 当前子弹已被手机或逆转器揭示时，概率为确定的 `100% / 0%`。
- 当前子弹未知时，按剩余实弹与空包弹数量计算比例。
- 手机揭示未来子弹后，该子弹会从未知池中移除，从而影响下一发概率。

## 本地运行

项目使用 Node.js 内置模块提供静态文件服务，无需安装依赖。

```bash
npm run dev
```

然后打开：

```text
http://localhost:4173
```

也可以使用任意静态服务器托管，例如：

```bash
npx serve .
```

## 运行测试

```bash
npm test
```

测试覆盖装填限制、击发记录、手机揭示、逆转器、概率计算、撤销状态克隆等核心逻辑。

## 部署

本项目是纯静态网站，可部署到：

- GitHub Pages
- Gitee Pages
- Cloudflare Pages
- Vercel
- Netlify
- 任意支持静态文件的 Web 服务器

部署时直接发布项目根目录即可，不需要构建步骤。

## 目录结构

```text
.
├─ assets/               # 背景与视觉资源
├─ docs/                 # README 截图
│  └─ images/
├─ fonts/                # 本地字体与 OFL 授权文件
├─ QRCode/               # 支付宝与微信赞赏码
├─ src/
│  └─ state.js           # 概率与游戏状态引擎
├─ tests/
│  └─ state.test.js      # 状态引擎测试
├─ app.js                # 页面交互与国际化
├─ index.html            # 页面结构
├─ styles.css            # 视觉、响应式与动效
├─ server.mjs            # 本地静态服务器
└─ package.json
```

## 技术栈

- HTML5
- CSS3
- Vanilla JavaScript ES Modules
- Node.js 内置测试框架
- 无框架、无构建工具、无后端依赖

## 字体授权

项目使用以下免费商用字体，均遵循 SIL Open Font License 1.1：

- **站酷庆科黄油体 / ZCOOL QingKe HuangYou**：中文标题。
- **Bebas Neue**：英文标题与数字。
- **Noto Sans SC**：中文与英文正文。

授权原文位于 `fonts/` 目录。

## 常见问题

### 刷新后会保留记录吗？

不会。项目刻意不保存数据，刷新后需要重新装填。

### 可以记录超过 10 发吗？

不可以。页面限制总数为 `1–10` 发。

### 道具使用次数有限制吗？

没有。一次性手机和逆转器均可不限次数使用。

### 支持电脑浏览器吗？

支持，但界面以手机竖屏为主要设计目标。

## 免责声明

本项目为非官方玩家辅助工具，与《恶魔轮盘》官方无关。游戏名称、规则及相关素材权利归原开发者所有。

## 赞赏支持

如果这个项目对你有帮助，可以请作者喝一杯咖啡。

<div align="center">

<table>
  <tr>
    <td align="center" valign="top">
      <strong>支付宝赞赏</strong><br /><br />
      <img src="QRCode/支付宝收款码.jpg" width="220" alt="支付宝赞赏码" />
    </td>
    <td align="center" valign="top">
      <strong>微信赞赏</strong><br /><br />
      <img src="QRCode/微信赞赏码.jpg" width="220" alt="微信赞赏码" />
    </td>
  </tr>
</table>

<sub>感谢每一位支持本项目的玩家。</sub>

</div>

---

<div align="center">

**由IRATA开发**

</div>
