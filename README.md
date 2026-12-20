<h1 align="center">Zerolang Demos</h1>

<p align="center">English &nbsp; <a href="README.zh-CN.md">中文</a></p>

<p align="center">
  <img src="how-zerolang-works.svg" width="100%" alt="How Zerolang works. An agent writes hex bytes. zero decodes them twice and tries to prove that every loop ends and every memory access is in bounds. It refuses the first draft at offset 01ac, the agent caps both loops, the second draft passes, and the same 434 bytes run as a galaxy simulation.">
</p>

[Zerolang](https://github.com/vercel-labs/zerolang) is a Vercel Labs research project by [Chris Tate](https://github.com/ctate): a toolchain for agent-written machine code. This is an independent collection of things made with it. Every Wasm core here was written byte by byte in hex by an AI agent and passes `zero validate-wasm` and `zero verify-wasm-leaf`. The figure replays a real refusal from building Encounter. The browser handles the controls and rendering.

## Encounter

Throw one galaxy at another and watch gravity pull out the tails and rings. Up to 176,000 stars, drawn the way old observatories saw them, black on a glass plate.

<p align="center">
  <a href="https://narmi924.github.io/zerolang-demos/#en"><img src="encounter.gif" width="100%" alt="Play Encounter. Two spiral galaxies swing past each other and fling out long curved tails."></a>
</p>
<p align="center"><a href="https://narmi924.github.io/zerolang-demos/#en">Play Encounter</a> &nbsp; <a href="encounter.hex">434-byte Wasm core</a></p>

## Regrow

One cell grows into an axolotl. Every cell runs the same small neural network and sees only its eight neighbours, so there is no picture of an axolotl anywhere in the program. Cut off a leg and it grows back.

<p align="center">
  <a href="https://narmi924.github.io/zerolang-demos/regrow.html#en"><img src="regrow.gif" width="100%" alt="Play Regrow. A single cell grows into a pink axolotl, loses its tail to a cut, and grows it back."></a>
</p>
<p align="center"><a href="https://narmi924.github.io/zerolang-demos/regrow.html#en">Play Regrow</a> &nbsp; <a href="regrow.hex">746-byte Wasm core</a> &nbsp; 6,240 bytes of trained weights</p>

## Zheng

A 21-string Chinese zither with no recordings in it. The strings are computed 48,000 times a second, and what you see on each one comes from the same numbers as what you hear. Turn on the sound and drag across them. Press left of the bridges to bend a note.

<p align="center">
  <a href="https://narmi924.github.io/zerolang-demos/zheng.html#en"><img src="zheng.gif" width="100%" alt="Play Zheng. Strings on a wooden soundboard blur and settle as a tune is played."></a>
</p>
<p align="center"><a href="https://narmi924.github.io/zerolang-demos/zheng.html#en">Play Zheng</a> &nbsp; <a href="zheng.hex">420-byte Wasm core</a></p>

## Tide

Type a word and let it dissolve. Hit **Reverse** halfway through. The waves recover every letter from just their last two states, without recording a single frame.

<p align="center">
  <a href="https://narmi924.github.io/zerolang-demos/tide.html#en"><img src="tide.gif" alt="Play Tide. The word TIME dissolves into waves and reappears."></a>
</p>
<p align="center"><a href="https://narmi924.github.io/zerolang-demos/tide.html#en">Play Tide</a> &nbsp; <a href="tide.hex">168-byte Wasm core</a></p>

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

Have another experiment? I'd love to try it. Send a pull request to `main` with a playable example and its hand-written `.hex` source.
