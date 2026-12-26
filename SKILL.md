---
name: swiss-slides
description: "Use when making a presentation, slide deck, pitch or talk in a quiet Swiss style: one idea a slide, thin rules, one typeface, a single purple accent, and charts that draw themselves. Makes one HTML file that also prints to PDF. Not for editable PowerPoint files."
---

# Swiss slides

A deck is one HTML file: no build step, no libraries, works offline. It opens in any browser and saves to PDF.

## Workflow

1. **Find the one thing.** Write the sentence the audience should repeat afterwards. It is usually the last slide.
2. **List the slides as headings only.** Read in order, the headings should tell the whole story. Cut any that do not move it on. Ten slides is plenty for ten minutes.
3. **Give each slide one job** and choose its form from the table below.
4. **Copy `template.html`** to the user's folder, set the `<title>`, and write the slides between `SLIDES START` and `SLIDES END`. Leave the CSS and script alone unless the design has to change. Markup for every slide is in `references/slides.md`.
5. **Check it.** Run `scripts/check.mjs`, look at every slide in the picture it makes, and fix what is wrong.

Never invent figures, quotes, names or results. If a number is missing, ask for it or leave the slide out. Say on the slide when a figure is an example or an estimate, and where it came from if that matters.

## Choosing the form

| You want to show | Use |
|---|---|
| One number that matters | Big number |
| What something is made of | Split bar |
| A share of a whole, two to four parts | Pie |
| Things compared with each other | Bars |
| Change over time | Line |
| When things happened | Timeline |
| Exact figures to look up | Table, five rows at most |
| Steps in order | Numbered list |
| How something looks | Picture, full width or a pair |
| One thing to remember | Closing sentence, with or without a drawing |

If a sentence says it better than a chart, use the sentence.

## The look

- **Layout.** Heading and one line of context on the left third, the thing itself on the right two thirds. Everything hangs from one thin rule at the top. Empty space at the bottom is right; do not fill it.
- **Type.** One typeface, light weight. Size does the work, so no bold, no capitals for emphasis and no small label above a heading.
- **Colour.** Paper, ink and greys. Purple marks the one part being talked about, once a slide at most. Many slides need none.
- **Lines.** One pixel. No boxes, cards, shadows, gradients, rounded panels, icons beside headings or emoji.
- **Words.** Headings are plain and short, in sentence case. No full stop on a short heading. Nothing smaller than 20px on the 1600 by 900 stage.

## Movement

- Things arrive in reading order: heading, then context, then content.
- Lines draw, bars grow from zero, pies turn once. Then everything stays still.
- Use `data-step="1"`, `"2"` and so on to hold something back until the next key press. Use it when the second thing only makes sense after the first, not for every bullet.
- No spinning, bouncing, flying in or slide-wide effects. People who ask for less motion get none, and print shows every step.

## Charts

- Bars always start at zero. The chart script does this; do not work around it.
- Label the lines and parts directly. Four parts at most in a pie; group the rest or use bars.
- One scale to a chart. Two different measures need two slides.
- The screen reader text for each chart is written from its data.

## Checking

```bash
node scripts/check.mjs deck.html check
```

This saves a picture of every slide and a PDF in `check/`, and warns about anything that runs past the edge. Add `--dark` to check the dark version. It needs Chrome and Node 22 or newer, and nothing else. Without them, open the file and go through every slide by hand.

Look for headings over three lines, labels touching a line or each other, more than one purple thing, and slides that need explaining twice.

## Giving it to the user

Tell them: arrow keys or space to move, `F` for full screen, and Print then Save as PDF for a copy to send. Add `data-theme="dark"` to `<html>`, or `?theme=dark` to the address, for a dark room.
