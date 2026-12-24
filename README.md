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

A scrollable essay, styled like a school exercise book, with small simulations you can play with. The film *Taare Zameen Par* (2007) runs through it as an example: Ishaan, the boy everyone calls lazy, and Nikumbh, the teacher who finally sees how his mind works.

1. **Two ways to think** - four puzzles with more than one road, on a chalkboard, including a side quest you can only solve by wandering off and finding a clue.
2. **The exam funnel** - mark a rainbow answer with a strict key, race the clock as the examiner, sit the side-quest puzzle again as a timed exam question, then watch a class of 100 get ranked (and re-ranked by what they actually know). A sticky note shows where your own choices sit on a line-to-web scale.
3. **What gets lost** - *Be Meera*: play one student through four school years and two big gates, then replay as Aarav and compare. An optional panel lets you change the rules.
4. **What could change** - drag assessment blocks onto an exam paper and try to hit three goals at once.
5. **The last scene** - a recap card of your run that you can save as an image, plus the fine print.

Small extras: a tiny Ishaan walks down the margin as you read (tap him), some phrases open side quests, and the window doodle in section 1 shows what Ishaan imagines. Sound is on by default and the mute button remembers your choice.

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
├── js/characters.js    # hand-drawn SVG portraits of the characters
├── js/faces.js         # small SVG faces for Meera, Aarav and classmates
├── js/walker.js        # the little Ishaan who walks down the margin
├── fonts/              # Fraunces, Source Sans 3 and Caveat (self-hosted)
├── sims/               # one file per simulation
├── assets/             # README screenshot, favicon, share image, photos
├── CNAME               # custom domain for GitHub Pages
└── LICENSE
```

## Good to know

- **It's a model, not real data.** Every student, mark and cutoff is simulated from my own assumptions. It shows how the system works, not real numbers for real students or boards. The last section of the site says what the model leaves out.
- **Nothing leaves your browser.** Your choices are kept in memory only, and the mute button is the only thing saved.
- **AI helped with the code.** I used an AI assistant to help write, explain and test parts of the code.
- **No AI-made art or audio.** The photos are from Wikimedia Commons (credited below), and everything else is drawn with code.

## Credits

- National Education Policy 2020, Ministry of Education, India
- ASER reports, Pratham
- PARAKH, national assessment centre under NEP 2020
- Format inspired by Nicky Case's explorable explanations (blog.ncase.me)

### Photo credits

All from Wikimedia Commons. Resized; the four marked "background removed" were also cut out of their backgrounds:

- Darsheel Safary (Ishaan): Bollywood Hungama, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [file](https://commons.wikimedia.org/wiki/File:DarsheelSafary.jpg), background removed
- Aamir Khan (Mr Nikumbh): Bollywood Hungama, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0), [file](https://commons.wikimedia.org/wiki/File:AamirKhan.jpg), background removed
- Kitchen funnel: Donovan Govan, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0), [file](https://commons.wikimedia.org/wiki/File:Kitchen_Funnel.jpg), background removed
- Finger signpost at a fork in the road, Hardcake Hall: Roger Templeman, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0), [file](https://commons.wikimedia.org/wiki/File:Finger_signpost_at_fork_in_road_at_Hardcake_Hall_-_geograph.org.uk_-_7724976.jpg)
- Used wooden paintbrushes: dejankrsmanovic, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0), [file](https://commons.wikimedia.org/wiki/File:Various_Used_Wooden_Paintbrushes_-_41511977320.jpg), background removed
- Wilf Perreault painting in his studio: Wilf Perreault, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0), [file](https://commons.wikimedia.org/wiki/File:Wilf-_painting_in_his_studio_2007_sm.jpg)

The photos keep their own licences above (the cut-out funnel stays CC BY-SA 3.0); the MIT License covers the code and text only.

## License

This project is licensed under the [MIT License](LICENSE). You're free to use, modify, and share it, as long as the original copyright notice is kept.
