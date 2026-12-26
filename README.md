# swiss-slides

A skill for Claude Code that makes presentations in a quiet Swiss style: one idea a slide, thin rules, one typeface, one accent colour, and charts that draw themselves.

![Slides from the example deck](previews/first-home.jpg)

Each deck is a single HTML file. It needs no internet or build step, works with a keyboard, clicks or swipes, and saves to PDF.

## Install

```bash
git clone https://github.com/rezvee6/swiss-slides ~/.claude/skills/swiss-slides
```

Then ask for a presentation, for example: "Make a ten slide deck about our delivery times with swiss-slides."

## What is inside

- `SKILL.md`: how to plan a deck and what it should look like
- `template.html`: the empty deck, with the design, charts and controls
- `references/slides.md`: the markup for every kind of slide
- `examples/first-home.html`: a full ten slide deck
- `scripts/check.mjs`: takes a picture of every slide, makes the PDF and warns about overflow

## Keys

Arrow keys or space to move, Home and End to jump, F for full screen.

The figures in the example are a worked example using scheme rules from December 2026. They are not financial advice.
