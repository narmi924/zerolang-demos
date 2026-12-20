<h1 align="center">Zerolang Demos</h1>

<p align="center">English &nbsp; <a href="README.zh-CN.md">中文</a></p>

All cores were written directly in hex and verified with [Zerolang](https://github.com/vercel-labs/zerolang). The browser handles the controls and rendering.

## Tide

Type a word and let it dissolve. Hit **Reverse** halfway through. The waves recover every letter from just their last two states, without recording a single frame.

<p align="center">
  <a href="https://narmi924.github.io/zerolang-demos/#en"><img src="tide.gif" alt="Play Tide. The word TIME dissolves into waves and reappears."></a>
</p>
<p align="center"><a href="https://narmi924.github.io/zerolang-demos/#en">Play Tide</a> &nbsp; <a href="tide.hex">168-byte Wasm core</a></p>

## Duet

From the front you see 你 (you). Turn 90° and you see 我 (me). Every bead stays in place. Drag the sculpture or try your own pair of letters.

<p align="center">
  <a href="https://narmi924.github.io/zerolang-demos/faces.html#en"><img src="duet.gif" alt="Play Duet. One sculpture reads 你 from the front and 我 from the side."></a>
</p>
<p align="center"><a href="https://narmi924.github.io/zerolang-demos/faces.html#en">Play Duet</a> &nbsp; <a href="faces.hex">195-byte Wasm core</a></p>

## Resonance

Change the pitch and watch 65,536 grains of sand trace the places where a vibrating plate barely moves. Try dragging a finger through the pattern at 416 Hz.

<p align="center">
  <a href="https://narmi924.github.io/zerolang-demos/resonance.html#en"><img src="resonance.gif" alt="Play Resonance. Sand forms a four-lobed flower, scatters and gathers into a ring crossed by two diagonals."></a>
</p>
<p align="center"><a href="https://narmi924.github.io/zerolang-demos/resonance.html#en">Play Resonance</a> &nbsp; <a href="resonance.hex">248-byte Wasm core</a></p>

---

Have another experiment? We'd love to try it. Send a pull request to `main` with a playable example and its hand-written `.hex` source.
