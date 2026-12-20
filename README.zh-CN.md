<h1 align="center">Zerolang 实验</h1>

<p align="center"><a href="README.md">English</a> &nbsp; 中文</p>

<p align="center">
  <img src="how-zerolang-works.zh-CN.svg" width="100%" alt="Zerolang 的工作原理。智能体写下十六进制字节，zero 解码两遍，再证明循环都会结束、内存不会越界。第一稿在 01ac 处被拒，智能体给两层循环都加上上限后通过，同样的 434 个字节跑出了星系模拟。">
</p>

[Zerolang](https://github.com/vercel-labs/zerolang) 是 Vercel Labs 的研究项目，作者是 [Chris Tate](https://github.com/ctate)，它是一套让智能体直接写机器码的工具链。这里是用它做出来的一组独立作品。每个 Wasm 核心都由 AI 智能体逐字节写成十六进制，并通过了 `zero validate-wasm` 和 `zero verify-wasm-leaf`。上图重放的是制作「相遇」时真实发生的一次拒绝。浏览器负责交互和渲染。

## 相遇

把一个星系扔向另一个，看引力甩出长尾和圆环。最多 176,000 颗星，画面照着老天文台的玻璃底片来，星是黑的，天是亮的。

<p align="center">
  <a href="https://narmi924.github.io/zerolang-demos/#zh"><img src="encounter.gif" width="100%" alt="试玩相遇。两个旋涡星系擦肩而过，甩出长长的弧形尾巴。"></a>
</p>
<p align="center"><a href="https://narmi924.github.io/zerolang-demos/#zh">试玩相遇</a> &nbsp; <a href="encounter.hex">434 字节的 Wasm 核心</a></p>

## 再生

一个细胞长成一只六角恐龙。每个细胞都跑着同一个小小的神经网络，只看得见身边的八个邻居，程序里没有一张六角恐龙的图。切掉一条腿，它会自己长回来。

<p align="center">
  <a href="https://narmi924.github.io/zerolang-demos/regrow.html#zh"><img src="regrow.gif" width="100%" alt="试玩再生。一个细胞长成粉色的六角恐龙，尾巴被切掉后又长了回来。"></a>
</p>
<p align="center"><a href="https://narmi924.github.io/zerolang-demos/regrow.html#zh">试玩再生</a> &nbsp; <a href="regrow.hex">746 字节的 Wasm 核心</a> &nbsp; 6,240 字节训练出的权重</p>

## 古筝

一张 21 弦的古筝，里面没有一段录音。琴弦每秒计算 48,000 次，你看见的弦形和听见的声音来自同一组数字。打开声音，划过琴弦。按住琴码左边，可以把音压弯。

<p align="center">
  <a href="https://narmi924.github.io/zerolang-demos/zheng.html#zh"><img src="zheng.gif" width="100%" alt="试玩古筝。木质琴面上的弦随乐曲振开，又慢慢静下来。"></a>
</p>
<p align="center"><a href="https://narmi924.github.io/zerolang-demos/zheng.html#zh">试玩古筝</a> &nbsp; <a href="zheng.hex">420 字节的 Wasm 核心</a></p>

## 逆潮

写下你的名字，等它散成水波，再点「倒流」。程序没录下过程，只靠最后两步的水波，就能把每一笔都算回来。

<p align="center">
  <a href="https://narmi924.github.io/zerolang-demos/tide.html#zh"><img src="tide.gif" alt="试玩逆潮。TIME 四个字母散成水波，又完整还原。"></a>
</p>
<p align="center"><a href="https://narmi924.github.io/zerolang-demos/tide.html#zh">试玩逆潮</a> &nbsp; <a href="tide.hex">168 字节的 Wasm 核心</a></p>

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
