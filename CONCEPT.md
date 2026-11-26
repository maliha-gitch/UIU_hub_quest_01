# Project Concept — Recursive Soundscapes

## One-line idea

Turn the branching behaviour of a recursive function into a relaxing soundscape that people can see, shape, hear, and export.

## Challenge interpretation

The Hub's Quest Epoch 1 challenge asks participants to choose a recursive function, accept user-defined recursion parameters, simulate and visualize the recursive process, map its behaviour to musical elements, provide audio playback controls, and allow compositions to be downloaded.

## Chosen concept: Fibonacci Echo

The project uses the recursive Fibonacci function:

```text
fib(n):
  if n <= 1: return n
  return fib(n - 1) + fib(n - 2)
```

Instead of showing only the final Fibonacci number, the application visualizes the full call tree. Every call is a node. Every non-base node branches into `fib(n - 1)` and `fib(n - 2)`. The base cases are the leaves.

## How recursion becomes music

| Recursive behaviour | Musical interpretation |
|---|---|
| Function call order | Note order / rhythm |
| Recursion depth | Octave and register |
| Node value and left/right path | Scale degree / pitch |
| Left or right branch balance | Stereo position |
| User-selected tempo | Time between notes |
| User-selected root note and scale | Tonal centre and harmonic mood |
| Ambient toggle | Soft sustained harmonic layer |
| Echo / space setting | Delay feedback and wet mix |

The same recursion input creates the same call-tree structure. Musical settings change how that structure is interpreted as sound.

## User journey

1. The visitor opens the studio.
2. They choose a Fibonacci input from 3 to 9.
3. They adjust tempo, root note, scale, timbre, ambience, and echo.
4. The app recursively builds the call tree and draws it as an SVG diagram.
5. The mapping layer converts each node into a note event.
6. The Web Audio API plays the soundscape while a Canvas visualizer animates.
7. The visitor can pause, stop, regenerate, or export the composition as a WAV file.

## Product principles

- **Relaxing first:** soft oscillator timbres, moderate note velocity, gentle envelopes, optional ambience, and user-controlled echo.
- **Understandable recursion:** every circle corresponds to one call; base cases are visible.
- **Immediate feedback:** changing the input regenerates the tree and note sequence.
- **Privacy by default:** no account, backend, database, tracking, or remote audio processing.
- **Accessible controls:** semantic HTML labels, keyboard-focus styles, responsive layout, and readable status text.

## Scope

### Implemented in this prototype

- Fibonacci recursion tree, input range 3–9.
- Interactive SVG tree visualization and call statistics.
- Pitch/rhythm mapping from recursion structure.
- Tempo, root note, scale, timbre, ambience, and echo controls.
- Live Web Audio playback with play, pause, and stop.
- Canvas soundscape visualization.
- Offline WAV rendering and browser download.
- Static project pages for architecture, guide, data/privacy, presentation, prompt log, and developer documentation.

### Deliberately not included

- Backend services, database, accounts, cloud sync, or persistent user profiles.
- User-uploaded samples or third-party music APIs.
- MP3, MIDI, or multi-track export.
- Collaboration, sharing, or saved composition libraries.

## Challenge deliverables mapping

| Challenge deliverable | Project implementation |
|---|---|
| Functional recursive algorithm with configurable parameters | `fibonacciTree()` and Fibonacci input slider |
| Interactive simulation or visualization | SVG Fibonacci call tree and live statistics |
| Procedural music-generation system | Node-to-note mapping in `buildComposition()` |
| UI with parameter controls and audio playback | `/app/` studio controls and player |
| Working audio export | OfflineAudioContext + WAV encoder |
| Polished, accessible relaxation-focused experience | Responsive dark UI, soft sound design, labels, focus states, and user guide |

## Evaluation alignment

The challenge brief weights relaxation and user experience at 35%, musical quality at 25%, creative use of recursion at 15%, visual design at 10%, interaction and usability at 10%, and technical execution at 5%. The prototype therefore prioritizes a calm interaction flow and audio experience while keeping the recursive algorithm visible and understandable.

## Possible future extensions (still frontend-only)

- Add other recursive patterns such as recursive binary branching or a fractal tree.
- Add more scales, chord modes, and per-branch instrument choices.
- Add a composition timeline and a note inspector.
- Add WAV quality settings and MIDI export.
- Add local-only preset import/export as JSON files, without a server or database.
