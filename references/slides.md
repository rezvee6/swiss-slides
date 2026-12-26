# Slide markup

Add `class="rise"` to anything that should arrive in order. Charts are JSON inside a `data-chart` box; `before` and `after` go round each number (`"before":"€"`, `"after":"%"`), and `"hot":true` makes one part purple. `locale` sets how numbers are written (default `en-IE`).

A working copy of nearly every slide is in `examples/first-home.html`.

## Title

```html
<section class="slide title">
  <h1 class="rise">What this is about</h1>
  <p class="rise">Who it is for, and when</p>
</section>
```

## Heading and content

Every slide below goes inside this. Add `wide` to the class to put the heading above and use the full width.

```html
<section class="slide">
  <header><h2 class="rise">Heading</h2><p class="rise">One line of context.</p></header>
  <div class="main">…</div>
</section>
```

## Big number

```html
<p class="number rise">42%</p>
<p class="rise quiet">What it is a percentage of.</p>
```

## Split bar and pie

```html
<div data-chart="split"><script type="application/json">
{"before":"€","parts":[{"name":"Rent","value":900},{"name":"Food","value":350},{"name":"Left over","value":250,"hot":true}]}
</script></div>
```

`data-chart="pie"` takes the same data.

## Bars

```html
<div data-chart="bars"><script type="application/json">
{"after":" ms","bars":[{"name":"Before","value":480},{"name":"After","value":120,"hot":true}]}
</script></div>
```

Seven bars at most.

## Line

`x` is the first and last label under the chart. `at` is which point to label, counting from 0. `below` puts the label under the line. `step` holds a line back until a key press. `top` sets the top of the scale.

```html
<div data-chart="line"><script type="application/json">
{"x":["January","June"],"lines":[
  {"name":"Last year","points":[[0,20],[1,24],[2,23],[3,30],[4,31],[5,35]],"at":2,"below":true},
  {"name":"This year","points":[[0,22],[1,30],[2,41],[3,48],[4,60],[5,72]],"at":3,"hot":true,"step":1}]}
</script></div>
```

## Timeline

Use on a `wide` slide. `at` is the date as a number, so gaps are true to scale. Four events at most, and not too close together.

```html
<div data-chart="time"><script type="application/json">
{"events":[{"at":2021,"when":"2021","what":"Started"},{"at":2023.5,"when":"June 2023","what":"Launched","hot":true}]}
</script></div>
```

## Table and lists

```html
<table class="rise">
  <thead><tr><th></th><th>Before</th><th>After</th></tr></thead>
  <tbody><tr><td>Load time</td><td>4.8 s</td><td>1.2 s</td></tr></tbody>
</table>

<ol><li class="rise">First step</li><li class="rise">Second step</li></ol>
```

`<ul>` works the same without numbers.

## Pictures

```html
<div class="pair">
  <figure class="rise"><img src="one.jpg" alt="What it shows"><figcaption>Before</figcaption></figure>
  <figure class="rise"><img src="two.jpg" alt="What it shows"><figcaption>After</figcaption></figure>
</div>
```

A single `<img>` works too. Keep pictures beside the deck, or put them in the file as data so there is only one thing to send.

## Closing sentence, with a drawing

Any `<path>` inside `svg.drawing` draws itself in order. Use thin, simple outlines, and set `stroke-width` so lines come out about two pixels wide.

```html
<section class="slide say">
  <svg class="drawing" viewBox="0 0 200 100" style="width:420px;margin-bottom:72px" stroke-width="1" aria-hidden="true">
    <path d="M0 90H200"/><path d="M40 90V40H160V90"/>
  </svg>
  <h2 class="rise">The one sentence to remember.</h2>
</section>
```
