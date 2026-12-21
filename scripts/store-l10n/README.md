# ストア画像（15 言語）の作り方

`fastlane/metadata/android/<locale>/images/` のスクリーンショット（`phoneScreenshots/1〜4.png`、1080×1920）と
フィーチャーグラフィック（`featureGraphic.png`、1024×500）を作るスクリプトです。

- `captions.json`：言語ごとのキャプション（1 枚 1 文）、Google Play に登録済みのアプリ名、使うフォント、元にするゲーム画面（ja は日本語版、それ以外は英語版。ゲームは日英だけ対応）
- `render.js`：`docs/store/<ja|en>-*.png` のゲーム画面に、その言語のキャプションの帯を付けて書き出す。フォントは Noto（@fontsource）。アラビア語は右から左

```bash
mkdir -p /tmp/l10n/fonts && (cd /tmp/l10n/fonts && npm init -y && npm i @fontsource/noto-sans-jp @fontsource/noto-sans-kr @fontsource/noto-sans-tc @fontsource/noto-sans-thai @fontsource/noto-sans-arabic @fontsource/noto-sans)
mkdir -p /tmp/l10n/l10n && cp scripts/store-l10n/captions.json /tmp/l10n/l10n/
node scripts/store-l10n/render.js /tmp/l10n "$PWD"
```
