# unchi-swipe

うんちをスワイプでやっつける、スマホ向けの暇つぶしゲーム。

## 遊ぶ

https://work-furukawa.github.io/unchi-swipe/

`main` に取り込むと、テストに通ったものが自動で公開される。

### 手元で動かす

```sh
npm start
```

パソコンでは http://localhost:8000 を開く。スマホでは、同じ Wi-Fi につないで `http://<パソコンのIPアドレス>:8000` を開く。
ビルドは不要。

## 調整する

速さ、難易度、得点、出現率、操作の判定は、すべて `src/config.js` にある。

## デザインを増やす

背景は `src/backgrounds.js` の `BACKGROUNDS`、うんちは `src/poops.js` の `POOPS` に追加すると、設定画面にも並ぶ。

効果音は `src/sound.js` の `SOUNDS` で、高さや長さを変えられる。

## テスト

```sh
npm test
```
