# typescript-ink-long-text-rerender-flicker-demo

## 简介

演示 Ink 在**已有很长正文**的前提下，每秒只在末尾追加一个字、触发整树 re-render 时，终端会不会出现闪屏。

适合肉眼观察 log-update 对大块文本的擦写行为。

## 快速开始

### 环境要求

- Node.js 18+
- pnpm

### 运行

```bash
pnpm install
pnpm start
```

启动后先看到约 120 行长文本，之后每秒末尾多一个「字」。

按 `q` 退出。

## 注意事项

- 必须在交互式 TTY 里跑；CI / 管道重定向时闪屏现象可能不同
- 闪不闪还受终端模拟器、字体、Ink 版本影响
- 本 demo 故意不用 `<Static>`：正文在动态区，每次 state 变化都会参与 diff

## 教程

### 要验证什么？

Ink 动态区更新时，会先清掉上一帧占用的行，再写新帧。正文很长时，哪怕只多 1 个字符，也可能触发**整块区域**重绘。这个 demo 把变化频率压到 1Hz，方便用眼睛判断有没有整屏闪一下。

### 原理

1. `useMemo` 生成初始长文本（120 行带序号句子）
2. `setInterval(1000)` 对同一段 `text` state 做 `+ growChar`
3. 每次 setState → React re-render → Ink diff → stdout 擦写
4. 顶栏 `tick` / `length` 同步变化，便于确认定时器在跑

### 关键代码

`index.tsx` 里：

- `buildLongText(initialRepeatCount)`：首屏长文
- `setText((t) => t + growChar)`：最小增量更新
- 顶栏与正文分两个 `Text`，观察是只有正文闪，还是连标题一起闪

## 可调参数

在 `index.tsx` 顶部常量：

- `initialRepeatCount`：初始行数，越大首屏越长
- `growChar`：每次追加的字符
- `tickIntervalMs`：追加间隔，默认 1000ms
