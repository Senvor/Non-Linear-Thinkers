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
