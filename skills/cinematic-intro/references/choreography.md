# Choreography

What each beat is for, how to pace it, and how to compose pictures for a flight. Read the first three sections for any intro. Read the rest before one with pictures.

## Contents

- [The beats and what each is for](#the-beats-and-what-each-is-for)
- [Pace](#pace)
- [The name](#the-name)
- [Colour and light](#colour-and-light)
- [What shows through the letters](#what-shows-through-the-letters)
- [Pictures: what a world is made of](#pictures-what-a-world-is-made-of)
- [Composing a world](#composing-a-world)
- [Doorways](#doorways)
- [The flight](#the-flight)
- [The end card](#the-end-card)
- [Phones](#phones)
- [Looking at the result](#looking-at-the-result)

## The beats and what each is for

| Beat | What the visitor sees | What it is for |
| --- | --- | --- |
| Trace | A line of light draws the outline of the name, a letter at a time | Says whose site this is, slowly enough to be read as writing |
| Light | Light comes up behind the letters and they fill | The name arrives whole. This is the still frame people remember |
| Hold | The lit name stands | A breath. Without it the dive feels like a mistake |
| Open | The fill thins and the letters become windows | Turns the name from a sign into a way in |
| Dive | The view glides to one letter and flies through the space it holds | The one big move. Slow for most of the way, then it rushes past |
| Worlds | Scenes pass at one steady speed, each first seen through the last | The owner's own pictures, as places |
| Rest | The last scene stands, creeping forward a little | Lets the best picture be looked at |
| Card | A fast pull back with wind in it, out through a second title that closes and lights | The announcement |
| Hand-over | The letter's opening becomes the page, or the sheet lifts | The page, exactly where it would have been |

Each beat is choreographed once. Nothing else moves. Do not add a second flourish (a shimmer on the fill, a bounce on the card) to "make it richer". Richness comes from the type and the pictures.

## Pace

The defaults add up to about six seconds for the short cut. They are a starting point for a name of five to ten letters.

- **The trace is the part people have opinions about.** `time.each` is how long one letter's outline takes. 1.5 s reads as brisk and confident. 2.5 s or more reads as ceremonial and suits a short name on a site that wants to feel slow. Ask after the first showing, not before.
- **Each letter's pen keeps an even pace**, a little slower at its two ends. It never crawls and never stops. Do not replace this with a strong ease: a line that rushes and then creeps looks like a loading bar.
- **`time.apart`** staggers the letters. Small values make the whole name draw nearly at once; larger ones make it read as handwriting, left to right.
- **The hold is short.** 0.7 s. People who ask for longer usually want the trace slower instead.
- **The dive speeds up by itself.** The view moves at a steady speed toward the sheet, and a thing flown through always seems to rush at the end. Do not add an ease-out to the dive: it would stall in the doorway, which is the one place it must not.
- **Between worlds there is no pause.** One steady speed all the way in, then a rest, then out. A pause at each world turns a flight into a slideshow.
- **Past eight seconds, say so.** A flight is a choice the owner makes knowing its length.

## The name

- **Use the name people say.** "Halden", not "Halden Studio Ltd". Up to about twelve letters on a line. A longer name goes on two lines with `\n`, which also makes it larger on a phone.
- **Use the face the page uses for headlines**, in a weight the page loads. The letters are the windows, so stems with some width show more. A hairline face still works, as a subtler opening.
- **Pick the letter to enter.** The engine opens that letter's outline with its dents filled in. An o, an e or a c opens as a round window and looks deliberate. An H or an n opens as a door. A letter with a stem and a bowl (d, b, p), or a wedge (W, A), opens lopsided, a stem opens as a slit, and a sign such as an ampersand opens as a blob. `through: 'auto'` takes the roundest letter that is roomy and near the middle, so an o, an e, an a or a c before any capital, and it leaves signs alone. The checker's report names the letter; look at the frames and override it if a better one is nearby. `references/plan.md` has the table.
- **A logo instead of text** works the same way, from its path data. See `references/plan.md`.
- **Nothing shifts.** If a line is set under the name, the name stands a little higher from the first frame, so it does not move when the line arrives. Keep that property if you ever add an ornament: reserve its space from the start.

## Colour and light

Three colours, taken from the project: the sheet, the ink, and the light.

- **The sheet** is the project's dark neutral. A real charcoal or navy, not pure black: pure black makes the glow look like a sticker.
- **The ink** is its light neutral, for the outline and the fill.
- **The light** is its accent, or a warm colour near it. It is drawn as soft light added over the sheet, so a mid-tone or brighter works: a rust, a teal, an amber. A colour nearer black than the middle (a navy, a bottle green, a burgundy) adds almost nothing. Lighten it for the glow, or use none.
- **A blend in the fill** (`fill: ['#ffd08a', '#ff7a59', '#a23b72']`) is the one place a gradient earns its keep. Use it when the brand has such a blend, not to decorate.
- **A light sheet** is possible: light ground, dark ink. Light does not show on a light ground, so there is no glow, and the opening is quieter. Use it when the page's first screen is dark.

If the project's rules forbid glow or gradients in general, an intro is still the place they are usually allowed. Say which rule it touches and record the exception in the project's own design notes.

## What shows through the letters

With no pictures, the letters open onto the live page. That decides how the opening looks, so look at the page's first screen as the thing being revealed.

- If the fill is the colour of the page's ground, the letters seem to turn into the page.
- Where a dark band of the page lies behind a letter, that letter seems to close again. A first screen that is one ground from top to bottom opens cleanly.
- The name stands in the middle of the screen, so that is the part of the page to look at, on a phone and on a laptop. A first section that ends a little under the middle, with a band of another ground below it, cuts the opening in two: the letter being entered opens onto both at once. The clean cure is in the page: let the first section fill the first screen (`min-height: 100svh`, less a fixed header). That changes the owner's page, so say that you did it, or ask first where the layout is not yours to touch. Failing that, keep the name on one line so it stands clear of the edge, or give the intro a picture as its first world, which keeps the page out of the letters altogether.
- A headline or a photograph behind the name shows in pieces through the letters, which is the effect. A first screen with nothing in its middle opens onto nothing much; in that case a picture makes a better first world.

## Pictures: what a world is made of

A world is a backdrop and, for a flight, cut-out pictures standing in front of it.

- **Only the owner's pictures.** Their photographs, their product shots, art made for them. If they have none, the short cut is the right cut.
- **A backdrop** fills the screen and then some. A photograph, or a picture painted for the scene: dense, on one theme, darker toward the edges and lit in the middle, where the eye rests. Flat patterns and plain gradients read as wallpaper.
- **Cut-outs** are single objects on a see-through ground: photographed or rendered, not cartoons, unless the brand is one. Cut them cleanly with no white edge, which makes a collage look like a scrapbook. A faint shadow under each helps it sit.
- **One quality throughout.** A sharp product shot next to a blurry frame pulled from a video looks like a mistake. Leave the weak picture out.
- **No logo inside a world.** The name has just been on screen for three seconds. A scene with the logo in it reads as an advertisement.
- **Nothing that looks like another company's product**, and nothing from the film or game that inspired the request.

## Composing a world

The fastest way to a scene that looks placed, not scattered, is to build it like a coat of arms. Write one reason beside each piece. If you cannot say why a piece is where it is, it should not be there.

- **One hero on the line of flight**: upright, the largest thing, in the middle. In every world but the last it holds the doorway.
- **Pairs either side**: two different things of the same kind (a lamp and a radio, not two lamps), at the same height and distance from the middle, both turned inward. Pairs are what makes it read as arranged.
- **A ladder of sizes**: the hero, then the pairs at about half its size, then small things. Size says what matters.
- **Something over the hero and something at its foot**, on the axis.
- **Small things in loose groups**, never in a row. They overlap, sit at different heights and turns, the larger behind, the way things are left on a table.
- **Everything stands on something and touches a neighbour.** A piece with backdrop all round it is floating. Give the scene a floor if it needs one.
- **Two large, dark, soft pieces at the top corners and two at the bottom**, nearest the eye (`depth` about `-0.5`). They frame the scene and are the first things to fly past. Place them far enough out that they pass round what matters, not across it.
- **Dense, but legible.** The backdrop should barely show between the pieces near the middle, and there should still be one obvious thing to look at.

Lay a world out for the moment it is first seen whole, which is just after the view comes through the doorway before it. Near pieces are then closer to the middle than where they end up. Look at that frame, not only the rest position.

Keep what matters inside the middle 100 by 100 units. A very wide screen shows more backdrop at the sides and nothing else, which is why the backdrop must be a picture and not a block of colour.

## Doorways

A doorway is where one world shows the next: a screen, a mirror, a window, an arch, a picture frame.

- The hero picture has a real hole there (see-through pixels). The `door` in the plan is the outline of that hole, in the world's units, measured from the picture.
- Draw the hero straight on and symmetrical. A doorway seen at an angle cannot be flown through.
- The doorway encloses the middle of the world, because that is where the view goes.
- Make the hole generous: a quarter to a third of the hero's width or more. A keyhole means a long zoom into a blurry picture.
- The next world is drawn only inside the doorway until the view is through it. So the two worlds can be different in colour and mood, and that contrast is what makes the passage read.

## The flight

The engine places the worlds one behind another, `time.world` seconds apart at flight speed, and flies in at one steady speed. It comes to rest one unit in front of the last world, where every layer is the size the plan gave.

- **Depth is all in `depth`.** Things in front of a world's plane rush past; things behind it drift. Spread the layers over the range in `references/plan.md` and the parallax takes care of itself.
- **Give every picture the same care at 2x.** As the view passes through a doorway, the hero is briefly many times its size. It only has to look right for a few frames, but a tiny picture turns to mush.
- **Three worlds is the most that reads.** Past that, people stop looking and wait.

## The end card

A card is for one fact: a date, an issue, "coming soon", a place. `card: { text, line }`.

- The view leaves the last world fast, with wind in the picture, and comes out through the letters of the card's title. The name does not come back; it has been seen.
- The title arrives huge, with the worlds still showing in its letters, and settles quickly at first and gently at the end. Then the letters close and light once.
- Keep `text` short and set it in the wordmark's face. Keep `line` to a few words.
- Do not put a button on the card. The page is one second away and has the button.

## Phones

- The name takes most of the width on a tall screen (`fit.tall`, 0.82). Two lines make it larger still.
- A tall screen shows a narrow slice of a wide backdrop. Set `focus` so the slice is the right one.
- Pairs that sit side by side on a laptop may crowd the hero on a phone. Keep the middle 100 by 100 units in mind: on a phone that square is the full width.
- Weak phones draw the same intro on a coarser canvas. Nothing has to be designed for that, but check the frame counts on a real one when you can.

## Looking at the result

Open the frame sheets the checker saves and go through them as a visitor.

1. **The first second.** Dark, with Skip in the corner. Not a flash of the page.
2. **Mid-trace.** Lines are thin, bright and even. The name is centred with air round it, on the phone sheet too.
3. **Lit.** The fill is solid, the light is a soft edge and not a fog. This frame should be good enough to be a poster.
4. **Open.** The letters are windows. What is in them is worth seeing.
5. **Mid-dive.** The entered letter is clearly the one being flown into, and its opening is a good shape.
6. **Each world, first seen whole.** One obvious thing to look at, nothing cut by the edge that matters, corner pieces not lying across the hero.
7. **The last frame before the hand-over.** With no pictures: mostly page. With pictures: the best picture, at rest.
8. **Afterwards.** The page, at the top, unmoved.

Then look at `other-shapes.jpg`: the name still fits on the small phone, the phone on its side, the square and the wide monitor.
