# Recursive Soundscapes — প্রজেক্ট আইডিয়া

## এক লাইনে আইডিয়া

একটি recursive function কীভাবে বারবার নিজেকে call করে, সেই branching pattern-কে visual tree হিসেবে দেখানো এবং সেই structure থেকেই relaxing music তৈরি করা।

## নির্বাচিত কনসেপ্ট: Fibonacci Echo

এই প্রজেক্টে Fibonacci recursion ব্যবহার করা হয়েছে। `fib(n)` যখন `n > 1`, তখন নিজেকে `fib(n-1)` এবং `fib(n-2)` হিসেবে call করে। `0` ও `1` হলো base case। অ্যাপে প্রতিটি function call একটি circle/node হিসেবে দেখা যাবে এবং পুরো recursion tree SVG দিয়ে আঁকা হবে।

## Recursion থেকে Music কীভাবে হবে?

- **Call order:** কোন node আগে execute হচ্ছে, সেটি note-এর sequence/rhythm নির্ধারণ করবে।
- **Recursion depth:** গভীরতা অনুযায়ী note-এর octave/register পরিবর্তন হবে।
- **Node value ও branch path:** কোন musical scale-এর কোন note বাজবে তা নির্ধারণ করবে।
- **Left/Right branch:** Stereo pan বা sound-এর position নির্ধারণ করবে।
- **Tempo:** note-এর মধ্যকার সময় নিয়ন্ত্রণ করবে।
- **Ambient layer:** নিচে soft harmonic pad যোগ করবে।
- **Echo/space:** sound-এ delay ও ambience-এর অনুভূতি তৈরি করবে।

## User কী করতে পারবে?

1. Fibonacci input 3–9 এর মধ্যে পরিবর্তন করতে পারবে।
2. Tempo, root note, musical scale এবং sound texture বেছে নিতে পারবে।
3. Ambient layer এবং echo/space নিয়ন্ত্রণ করতে পারবে।
4. Recursion tree ও statistics দেখতে পারবে।
5. Generated soundscape play, pause ও stop করতে পারবে।
6. নিজের তৈরি music WAV file হিসেবে download করতে পারবে।

## Backend / Database

এই প্রজেক্টে কোনো backend, database, login, account, API বা cloud storage নেই। সব calculation, visualization এবং audio generation browser-এর ভেতরেই হবে। WAV export করলে ফাইলটি user-এর device-এ download হবে।

## Challenge-এর সাথে মিল

| PDF-এর requirement | Project-এর feature |
|---|---|
| Configurable recursive algorithm | Fibonacci input slider |
| Interactive simulation / visualization | SVG recursion call tree |
| Procedural music generation | Recursive node থেকে note generation |
| Parameter controls + audio playback | Studio control panel ও audio player |
| Audio export | Browser থেকে WAV download |
| Relaxing, polished experience | Dark calm UI, soft tones, ambience, responsive layout |

## কেন Fibonacci?

Fibonacci recursion সহজে বোঝানো যায়, কিন্তু এর call tree-তে অনেকগুলো branch তৈরি হয়। তাই একইসাথে recursion শেখানো, visualization দেখানো এবং music sequence তৈরি করার জন্য এটি একটি ভালো starting point।

## ভবিষ্যতে যোগ করা যেতে পারে

- Recursive binary tree বা fractal tree algorithm।
- আরও বেশি musical scale ও instrument texture।
- Note timeline ও per-node sound inspector।
- MIDI export এবং local JSON preset import/export।

এসব future extension; বর্তমান prototype-এ এগুলো নেই।
