# unchi-swipe

うんちをスワイプでやっつける、スマホ向けの暇つぶしゲーム。

## 遊ぶ

```sh
npm start
```

パソコンでは http://localhost:8000 を開く。スマホでは、同じ Wi-Fi につないで `http://<パソコンのIPアドレス>:8000` を開く。
ビルドは不要で、`index.html`、`style.css`、`src/` を静的ホスティングに置けば公開できる。

## 調整する

速さ、難易度、得点、出現率、操作の判定は、すべて `src/config.js` にある。

## デザインを増やす

背景は `src/backgrounds.js` の `BACKGROUNDS`、うんちは `src/poops.js` の `POOPS` に追加すると、設定画面にも並ぶ。

効果音は `src/sound.js` の `SOUNDS` で、高さや長さを変えられる。

## テスト

```sh
npm test
```
