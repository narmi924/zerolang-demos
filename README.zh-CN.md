<h1 align="center">Zerolang 实验</h1>

<p align="center"><a href="README.md">English</a> &nbsp; 中文</p>

每个实验的 Wasm 核心都直接用十六进制写成，经过 [Zerolang](https://github.com/vercel-labs/zerolang) 验证。浏览器负责交互和渲染。

## 逆潮

写下你的名字，等它散成水波，再点「倒流」。程序没录下过程，只靠最后两步的水波，就能把每一笔都算回来。

<p align="center">
  <a href="https://narmi924.github.io/zerolang-demos/#zh"><img src="tide.gif" alt="试玩逆潮。TIME 四个字母散成水波，又完整还原。"></a>
</p>
<p align="center"><a href="https://narmi924.github.io/zerolang-demos/#zh">试玩逆潮</a> &nbsp; <a href="tide.hex">168 字节的 Wasm 核心</a></p>

## 双面

正面看是「你」，转过 90° 就成了「我」。每颗珠子都固定在原位。拖动雕塑看看中间的模样，也可以换成「山」和「海」。

<p align="center">
  <a href="https://narmi924.github.io/zerolang-demos/faces.html#zh"><img src="duet.gif" alt="试玩双面。同一座雕塑，正面看是「你」，侧面看是「我」。"></a>
</p>
<p align="center"><a href="https://narmi924.github.io/zerolang-demos/faces.html#zh">试玩双面</a> &nbsp; <a href="faces.hex">195 字节的 Wasm 核心</a></p>

## 共振

65,536 颗沙粒聚在金属板上振动最弱的地方。换个音高，花纹就变了。试试在 416 Hz 时划开那朵四瓣花，看它重新合拢。

<p align="center">
  <a href="https://narmi924.github.io/zerolang-demos/resonance.html#zh"><img src="resonance.gif" alt="试玩共振。沙粒聚成四瓣花，散开后又围成一道被对角线穿过的圆环。"></a>
</p>
<p align="center"><a href="https://narmi924.github.io/zerolang-demos/resonance.html#zh">试玩共振</a> &nbsp; <a href="resonance.hex">248 字节的 Wasm 核心</a></p>

---

还有什么有趣的玩法？欢迎向 `main` 分支提交 PR，带上能直接试玩的作品和手写的 `.hex` 源码。
