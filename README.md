<div align="center">

# Non-Linear Thinkers

**Why is India's education system so bad for non-linear thinkers?**

An interactive explorable about how exam-first schooling treats minds that think in jumps, links and side quests.

**[Live Preview](https://nonlinearthinkers.senvor.dev)**

[![Non-Linear Thinkers](assets/preview.png)](https://nonlinearthinkers.senvor.dev)

</div>

---

> **Status: in progress.** The page and its four sections are set up, but the writing and the simulations are still to come.

## What is it?

A scrollable essay with small simulations you can play with.

## Why I Built It

I made this for [Hack Club Explorables](https://explorables.hackclub.com), a program where you build an explorable essay, basically an essay you can play with.

The topic I picked is something I think about a lot. India's education system is built around exams, and exams reward one kind of thinking: memorize, follow the steps, write the right answer. But some minds don't work in a straight line. They think in jumps, connect random things and go off on side quests, and the system mostly treats that as a problem instead of a strength.

I didn't want to just write another rant about it. With small interactive simulations, you can actually play with the argument and see it for yourself instead of only reading it.

## How to Use It

Open the [live site](https://nonlinearthinkers.senvor.dev), or run it locally:

```
git clone https://github.com/Senvor/non-linear-thinkers.git
cd non-linear-thinkers
python -m http.server 8000
```

Then open http://localhost:8000.

## Tech Stack

- **HTML, CSS, JavaScript** - plain static site, no build step, no libraries
- **ES modules** - one JavaScript file per section
- **GitHub Pages** - hosting

All visuals are drawn with code (HTML elements and CSS). No images, art or audio were AI-generated.

## Project Structure

```
non-linear-thinkers/
├── index.html          # the essay and its sections
├── css/style.css       # styles
├── js/main.js          # mounts each section's simulation
├── sims/               # one file per simulation
├── assets/preview.png  # README screenshot
├── CNAME               # custom domain for GitHub Pages
└── LICENSE
```

## About the model

Every student, mark and cutoff in this project is simulated. It shows a mechanism and is not real data about real students or boards. The numbers are the author's assumptions. See the last section of the site for what the model leaves out.

## Sources and credits

- National Education Policy 2020, Ministry of Education, India
- ASER reports, Pratham
- PARAKH, national assessment centre under NEP 2020
- Format inspired by Nicky Case's explorable explanations (blog.ncase.me)

## License

This project is licensed under the [MIT License](LICENSE). You're free to use, modify, and share it, as long as the original copyright notice is kept.
