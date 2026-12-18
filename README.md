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

## How to Use It

Open the [live site](https://nonlinearthinkers.senvor.dev), or run it locally:

```
git clone https://github.com/Senvor/non-linear-thinkers.git
cd non-linear-thinkers
python -m http.server 8000
```

Then open http://localhost:8000.

## Tech Stack

- **HTML, CSS, JavaScript** - plain static site, no build step
- **GitHub Pages** - hosting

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

## License

This project is licensed under the [MIT License](LICENSE). You're free to use, modify, and share it, as long as the original copyright notice is kept.
