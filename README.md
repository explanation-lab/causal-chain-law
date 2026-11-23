# Causal chain law

[Open the participant study](code/experiment1/pilot1/index.html) · [Open the study reviewer](code/experiment1/pilot1/review.html) · [Read the recording script](code/experiment1/pilot1/script.html)

Experiment 1, Pilot 1 opens in Recess Square in the town of Maplewood. Participants travel to Orchard Hill, Maplewood School and Maplewood Library. At each stop they meet three children, watch the full cast in one uninterrupted captioned story and return to the playground to decide what happens to the children’s slide tickets.

![Two children wait on the slide deck above the injured child and the empty-slide sign](code/experiment1/pilot1/media/playground/recess-square-preview.jpg)

## Review the materials

The short preview follows the library event and one ticket from Ravi to Ben. The full recordings run through practice, all three visits and their square decisions at the participant’s pace. [Library and one ticket](code/experiment1/pilot1/previews/library-and-one-ticket.mp4) · [Landscape recording](code/experiment1/pilot1/previews/participant-landscape.mp4) · [Portrait recording](code/experiment1/pilot1/previews/participant-portrait.mp4)

Open the researcher view from the local clone in Chrome or Safari. The upper-right **Study reviewer** panel opens with controls for place, version and screen. **Story moments** jumps to an action in the continuous film. Scrub to inspect an exact instant, use **Replay** to revisit the selected moment, or use **Previous** and **Next** to move across the visit. Browser Back and Forward restore reviewer locations. **Hide controls** collapses the panel. Entering full screen also collapses it. The recording script uses the captions and prompts from the study.

| Visit | Cast | Editable Blender source |
| --- | --- | --- |
| Orchard Hill · the wagon | Leo, Maya, Sam | [Orchard Hill and Recess Square](code/experiment1/pilot1/author/Orchard%20Hill.blend) |
| Maplewood School · the block tower | Nora, Eli, June | [Classroom](code/experiment1/pilot1/author/blocks.blend) |
| Maplewood Library · the box on the shelf | Ravi, Tess, Ben | [Library](code/experiment1/pilot1/author/shelf.blend) |

The page fills the viewport on entry. **Try the slide** requests native browser full screen. The **Full screen** button also works after exiting or resuming. Each greeting takes place in the story set with a name label and a soft face light. Children carrying a prop look up or nod. The story establishes the cast together and follows the action in one continuous shot. Captions change with the action, and the advance button appears after the outcome. The story uses separate 16:9 desktop, 4:3 landscape tablet and 3:4 portrait tablet camera framings. Both browser entries and all participant media work directly from the local folder on desktop. For a tablet visit, serve the pilot directory over HTTP or HTTPS and open its index page in the tablet browser.

## Assignment and responses

The three-context draft assigns each participant one careless, one accidental and one intentional story. Context-to-condition mapping and visit order are randomized separately. Only one version of each event appears per session. The planned six-context design uses two of each condition.

Kit, Jo and Pip appear only in the warm-up. Jo spends one ticket on a trip down the slide. Participants watch and try a give and a skip, then practice tapping **Done**. Each story brings its own three children back to the square with four fresh slide tickets apiece.

Drag a ticket from either source child to give the injured child another trip, or to the empty-slide sign to skip that trip. A picked-up ticket leaves an empty slot. A missed drop restores it. Space and the arrow keys support the same moves. **Undo** reverses the last transfer. **Done** shows the final balances and **Finish choice** confirms them, including a decision to leave all tickets in place.

The response records both donors' identities and roles, how much each gave to each destination, the ordered moves, undo history, balances, response times and randomized positions. Each story row includes the context, condition, visit position, local film and timed caption text with source slide numbers.

In the participant entry, refreshing the same browser tab restores the itinerary, current screen and unfinished recess choice when session storage is available. **Save answers** downloads the local session as JSON. Researcher navigation runs separately from participant data. Consent, central response collection and recruitment remain to be configured before collecting research data.

## Authoring and rendering

Start in `code/experiment1/pilot1` and start the local media server with `node author/serve.cjs 8000`. The [Orchard Hill studio](http://127.0.0.1:8000/author/studio.html), [school studio](http://127.0.0.1:8000/author/studio.html?room=blocks) and [library studio](http://127.0.0.1:8000/author/studio.html?room=shelf) have a condition selector and timeline.

The existing Blender files can be edited directly. To regenerate the models and replace the corresponding Blender file and GLB from source, use Blender 4.5 LTS.

```sh
blender -b --python-exit-code 1 -P author/build_practice.py
blender -b --python-exit-code 1 -P author/build_scene.py
blender -b --python-exit-code 1 -P author/build_rooms.py -- blocks
blender -b --python-exit-code 1 -P author/build_rooms.py -- shelf
```

The wagon takes each occupy 576 frames at 24 fps. The classroom and library takes each occupy 384 frames. All three files order the takes as careless, accidental, intentional. The GLB retains the full-cast camera and keyed ankle, knee, arm, body and prop movement. The town and room studios apply surface finishes and lighting. The joint motion for the greetings, the name spotlights and the three viewport framings live in [ensemble.js](code/experiment1/pilot1/author/ensemble.js). The exact silent greeting and story lines for later recording live in [story.js](code/experiment1/pilot1/story.js). The school and library have hinged doors and open thresholds. Their 6.5-second journeys show the indoor set through the doorway and settle onto the same camera used for the introductions. The room visible from the entrance contains the cast and props for the assigned condition. The return begins with that condition’s final pose and travels out through the same door.

With Node.js, Playwright, Chromium and FFmpeg installed and the local server running, regenerate the silent stories, in-scene greetings and their posters.

```sh
node author/render.cjs http://127.0.0.1:8000/author/studio.html
node author/render.cjs http://127.0.0.1:8000/author/studio.html --set=blocks
node author/render.cjs http://127.0.0.1:8000/author/studio.html --set=shelf
python3 author/pack_playground.py
node author/render_playground.cjs
```

The playground packer extracts the character rigs from the story and warm-up GLBs. The interactive layer loads just the current cast. The playground photographer captures all randomized arrangements for use on devices with 3D acceleration unavailable.

Use `--town` with the wagon renderer to regenerate travel films. Use `--samples` for temporary frame sheets' source images or `--layout=wide`, `--layout=tablet` or `--layout=portrait` for a single framing. Set `CHROMIUM_PATH` or `FFMPEG_PATH` to select local executables. The participant screen layout, button treatment, Nunito typeface, daylight and meadow finish follow the Willow Valley adult pilot. Kids Law informed the town visits and read-aloud staging. Bundled library and font licenses are in [vendor](code/experiment1/pilot1/vendor).
