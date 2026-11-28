<div align="center">

# Buckshot Roulette · Shell Tracker

**Live Shell Tracking & Probability Prediction**

English | [中文](./README-zh_CN.md)

[**Live Demo**](https://emlp.yilata.cn/) · [**Author's Blog**](https://blog.yilata.cn/)

A mobile-first shell tracker and probability predictor for *Buckshot Roulette*.

![Vanilla JS](https://img.shields.io/badge/Vanilla-JS-d6b56f)
![Static Site](https://img.shields.io/badge/Static-Site-9b2f27)
![Mobile First](https://img.shields.io/badge/Mobile-First-477a97)
![No Backend](https://img.shields.io/badge/No-Backend-4b4436)
![Languages](https://img.shields.io/badge/Languages-English%20%2F%20中文-c2a467)

</div>

---

## About

This is a pure static, backend-free companion website for *Buckshot Roulette*. Load your shells, record each live or blank shot in order, and see the next-shell probability update instantly based on the remaining unknown shells.

It also supports both in-game items:

- **Disposable Phone**: reveals a shell at a selected position, counted from the current shell.
- **Inverter**: automatically flips the current shell after confirmation, updating the remaining counts or probability.

No data is saved. Reloading the page starts a fresh session.

## Features

- Choose live and blank shell counts independently from `0–10`, with a total limit of `1–10`.
- Real-time live and blank probability for the next shell.
- Shell-order visualization with the current shell highlighted.
- Step-by-step undo for shots and item actions.
- “Next Round” with confirmation when the current round has records.
- Unlimited use of the disposable phone and inverter.
- Chinese and English interfaces, with Chinese as the in-app default.
- Mobile-portrait-first layout, including support for 320px screens.
- Local fonts, backgrounds, and donation QR codes with no external runtime dependencies.
- Supports `prefers-reduced-motion`.

## Screenshots

<div align="center">

| Loadout | Tracking & Probability |
| :---: | :---: |
| ![Loadout](docs/images/setup.png) | ![Tracking and probability](docs/images/tracker.png) |

</div>

## Item Rules

### Disposable Phone

Starting from the **current shell**, select the position and shell type you want to reveal. Revealing a shell does not fire it or advance the sequence, but it changes the probability calculation.

For example, with 3 shells remaining, choosing position 2 reveals the shell immediately after the current one.

### Inverter

After tapping the inverter, simply confirm whether to invert:

- If the current shell is known, it automatically switches between live and blank, and the remaining counts are adjusted.
- If the current shell is unknown, the probability is updated from the remaining live and blank counts. The actual result is settled when the shot is recorded.

The inverter only changes the current shell. It does not fire or advance the sequence.

## Probability Calculation

Probability is calculated from the **remaining unknown shells**:

- If the current shell has been revealed by the phone or inverter, the probability is a certain `100% / 0%`.
- Otherwise, the ratio is calculated from the remaining live and blank counts.
- When the phone reveals a future shell, that shell is removed from the unknown pool, affecting the next-shell probability.

## Local Development

The project uses Node.js built-in modules to serve static files. No dependencies need to be installed.

```bash
npm run dev
```

Then open:

```text
http://localhost:4173
```

You can also host it with any static server, for example:

```bash
npx serve .
```

## Tests

```bash
npm test
```

Tests cover loadout limits, shot recording, phone reveals, inverter behavior, probability calculations, and state cloning for undo.

## Deployment

This project is a pure static website and can be deployed to:

- GitHub Pages
- Gitee Pages
- Cloudflare Pages
- Vercel
- Netlify
- Any web server that supports static files

Publish the project root directly. No build step is required.

## Project Structure

```text
.
├─ assets/               # Backgrounds and visual assets
├─ docs/                 # README screenshots
│  └─ images/
├─ fonts/                # Local fonts and OFL licenses
├─ QRCode/               # Alipay and WeChat donation QR codes
├─ src/
│  └─ state.js           # Probability and game-state engine
├─ tests/
│  └─ state.test.js      # State-engine tests
├─ app.js                # Interaction and internationalization
├─ index.html            # Page structure
├─ styles.css            # Visuals, responsiveness, and motion
├─ server.mjs            # Local static server
└─ package.json
```

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript ES Modules
- Node.js built-in test runner
- No framework, build tool, or backend dependency

## Font Licenses

The project uses the following free commercial-use fonts, all licensed under the SIL Open Font License 1.1:

- **ZCOOL QingKe HuangYou**: Chinese headings.
- **Bebas Neue**: English headings and numbers.
- **Noto Sans SC**: Chinese and English body text.

The full license texts are located in `fonts/`.

## FAQ

### Are records kept after refreshing?

No. The project intentionally does not save data. Reload the page and load your shells again.

### Can I record more than 10 shells?

No. The total shell count is limited to `1–10`.

### Are the items limited by use count?

No. The disposable phone and inverter can be used without a limit.

### Does it work on desktop browsers?

Yes, but the interface is designed primarily for mobile portrait screens.

## Disclaimer

This is an unofficial player-made companion tool and is not affiliated with the official *Buckshot Roulette*. Game names, rules, and related assets belong to their respective owners.

## Support

If this project helps you, you can buy the author a coffee.

<div align="center">

<table>
  <tr>
    <td align="center" valign="top">
      <strong>Alipay</strong><br /><br />
      <img src="QRCode/支付宝收款码.jpg" width="220" alt="Alipay donation QR code" />
    </td>
    <td align="center" valign="top">
      <strong>WeChat Pay</strong><br /><br />
      <img src="QRCode/微信赞赏码.jpg" width="220" alt="WeChat Pay donation QR code" />
    </td>
  </tr>
</table>

<sub>Thank you to every player who supports this project.</sub>

</div>

---

<div align="center">

**由IRATA开发**

</div>
