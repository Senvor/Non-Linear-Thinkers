<div align="center">

# Non-Linear Thinkers

**Why is India's education system so bad for non-linear thinkers?**

An interactive explorable about how exam-first schooling treats minds that think in jumps, links and side quests.

![Hackatime](https://hackatime.hackclub.com/api/v1/badge/U0B4TE3MN1G/Senvor/non-linear-thinkers)

**[Website](https://nonlinearthinkers.senvor.dev)**

<a href="https://nonlinearthinkers.senvor.dev"><img src="assets/preview.png" alt="Non-Linear Thinkers title card" width="800" /></a>

</div>

---

## What is it?

A scrollable essay, styled like a school exercise book, with small simulations you can play with. It opens and closes with the film *Taare Zameen Par* (2007) and Ishaan, the boy everyone calls lazy.

0. **The cover** - draw any road from the question to the answer, then watch a strict key mark your own line. Widen the key and the marks climb.
1. **Two ways to think** - four puzzles with more than one road, including a side quest you can only solve by finding a clue and then dragging the sun until the shadows line up.
2. **The exam funnel** - mark a rainbow answer with a strict key, race the clock as the examiner, sit the side-quest puzzle again as a timed exam question, then watch a class of 100 get ranked (and re-ranked by what they actually know).
3. **What gets lost** - drag one mark in a sentence and watch the rest of it change. Then *Be Meera*: play one student through four school years and two big gates, then replay as Aarav and compare. An optional panel lets you change the rules.
4. **What could change** - drag assessment blocks onto an exam paper and try to hit three goals at once.
5. **The last scene** - a recap card of your run that you can save as an image, the limits of the model, and the sources.

Small extras: some phrases open side quests, and the window doodle in section 1 shows what Ishaan imagines. Sound is off by default, and the button remembers your choice.

## Why I Built It

I made this for [Hack Club Explorables](https://explorables.hackclub.com), a program where you build an explorable essay, basically an essay you can play with.

The topic I picked is something I think about a lot. India's education system is built around exams, and exams reward one kind of thinking: memorize, follow the steps, write the right answer. But some minds don't work in a straight line. They think in jumps, connect random things and go off on side quests, and the system mostly treats that as a problem instead of a strength.

I didn't want to just write another rant about it. With small interactive simulations, you can actually play with the argument and see it for yourself instead of only reading it.

## How to Use It

Open the [website](https://nonlinearthinkers.senvor.dev), or run it locally:

```
git clone https://github.com/Senvor/Non-Linear-Thinkers.git
cd non-linear-thinkers
python -m http.server 8000
```

Then open http://localhost:8000.

## Tech Stack

- **HTML, CSS, JavaScript** - plain static site, no build step, no libraries
- **Fonts** - Fraunces, Source Sans 3 and Caveat (SIL Open Font License), self-hosted
- **ES modules** - one JavaScript file per section
- **GitHub Pages** - hosting

## Project Structure

```
non-linear-thinkers/
├── index.html          # the essay and its sections
├── css/style.css       # styles
├── js/main.js          # mounts each section's simulation
├── js/model.js         # the simulated students, marking and pipeline maths
├── js/state.js         # the reader's choices, in memory only
├── js/ui.js            # shared helpers: count-ups, stamps, optional sound
├── js/drag.js          # touch + mouse drag for cards
├── js/faces.js         # small SVG faces for Meera, Aarav and classmates
├── fonts/              # Fraunces, Source Sans 3 and Caveat (self-hosted)
├── sims/               # one file per simulation
├── assets/             # README screenshot, favicon, share image
├── CNAME               # custom domain for GitHub Pages
└── LICENSE
```

## Good to know

- **It's a model, not real data.** Every student, mark and cutoff is simulated from my own assumptions. It shows how the system works, not real numbers for real students or boards. The last section of the site says what the model leaves out.
- **Nothing leaves your browser.** Your choices are kept in memory only, and the sound setting is the only thing saved.
- **AI helped with the code.** I used an AI assistant to help write, explain and test parts of the code.
- **No AI-made art or audio.** Everything you see and hear is made with code.

## What I Learned

- Turning an argument into small simulations people can play with
- Writing an essay that people actually want to scroll through
- Building each simulation as its own plain JavaScript file
- Finding and citing real sources, like CBSE examiner instructions
- Cutting stuff: removing extras made the whole thing clearer

## Credits

- National Education Policy 2020, Ministry of Education, India
- CBSE marking scheme, Class 10, 2025: general instructions to examiners
- Burdett, N. (2017), Review of High Stakes Examination Instruments, RISE Working Paper 17/018
- Business Today (2026), on CBSE's 2026 board exam changes
- ASER reports, Pratham
- PARAKH, national assessment centre under NEP 2020
- Format inspired by Nicky Case's explorable explanations (blog.ncase.me)

## License

This project is licensed under the [MIT License](LICENSE). You're free to use, modify, and share it, as long as the original copyright notice is kept.
