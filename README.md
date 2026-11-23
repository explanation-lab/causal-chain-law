# Causal chain law

[Open the participant study](code/experiment1/pilot1/index.html) · [Open the researcher view](code/experiment1/pilot1/review.html) · [Six-case design and proposed visits](code/experiment1/pilot1/DESIGN.md)

Experiment 1, Pilot 1 opens in Recess Square in the town of Maplewood. Participants travel to Orchard Hill, Maplewood School and Maplewood Library. At each stop they meet three children, advance through the captioned story at their own pace and return to the playground to decide what happens to recess.

![Moving play turns between the children and the time-out box on the lawn in Recess Square](code/experiment1/pilot1/media/playground/recess-square-preview.jpg)

## Review the materials

Open the researcher view from the local clone in Chrome or Safari. Choose **Show reviewer** to select a place, condition or story screen. **Hide reviewer** restores the participant view. The review and participant entries use the same movies, captions, cast introductions, buttons and allocation controls.

| Visit | Cast | Editable Blender source |
| --- | --- | --- |
| Orchard Hill · the wagon | Leo, Maya, Sam | [Orchard Hill and Recess Square](code/experiment1/pilot1/author/Orchard%20Hill.blend) |
| Maplewood School · the block tower | Nora, Eli, June | [Classroom](code/experiment1/pilot1/author/blocks.blend) |
| Maplewood Library · the box on the shelf | Ravi, Tess, Ben | [Library](code/experiment1/pilot1/author/shelf.blend) |

The page fills the viewport on entry. **Start exploring** requests native browser full screen. The **Full screen** button also works after exiting or resuming. The caption stays visible when the movie ends, and the outlined advance button appears. The story uses separate 16:9 desktop, 4:3 landscape tablet and 3:4 portrait tablet camera framings. Both browser entries and all participant media work directly from the local folder on desktop. For a tablet visit, serve the pilot directory over HTTP or HTTPS and open its index page in the tablet browser.

## Assignment and responses

The three-context draft assigns each participant one careless, one accidental and one intentional story. Context-to-condition mapping and visit order are randomized separately. Only one version of each event appears per session. The planned six-context design uses two of each condition.

In Recess Square the three Blender characters stand on the lawn with their play turns above their heads. Everybody starts with four. Drag a turn from either child's bar onto the injured child or the open time-out box, or tap a source and then a destination. Both children can give up turns in the same decision. **Undo** reverses the last move, **Done** shows the final balances on the playground, and **Finish choice** records the decision. Choosing **Done** immediately leaves everyone’s turns in place.

The response records both donors' identities and roles, how much each gave to each destination, the ordered moves, undo history, balances, response times and randomized positions. Each story row includes the context, assigned condition, visit position, caption, slide number when applicable and local media file.

In the participant entry, refreshing the same browser tab restores the itinerary, current screen and unfinished recess choice when session storage is available. **Save answers** downloads the local session as JSON. Researcher navigation runs separately from participant data. Consent, central response collection and recruitment remain to be configured before collecting research data.

## Authoring and rendering

Start in `code/experiment1/pilot1` and serve it with `python3 -m http.server 8000 --bind 127.0.0.1`. The [Orchard Hill studio](http://127.0.0.1:8000/author/studio.html), [school studio](http://127.0.0.1:8000/author/studio.html?room=blocks) and [library studio](http://127.0.0.1:8000/author/studio.html?room=shelf) have a condition selector and timeline.

The existing Blender files can be edited directly. To regenerate the models and replace the corresponding Blender file and GLB from source, use Blender 4.5 LTS.

```sh
blender -b --python-exit-code 1 -P author/build_scene.py
blender -b --python-exit-code 1 -P author/build_rooms.py -- blocks
blender -b --python-exit-code 1 -P author/build_rooms.py -- shelf
```

The wagon takes each occupy 432 frames at 24 fps. The classroom and library takes each occupy 336 frames. All three files order the takes as careless, accidental, intentional. The GLB retains the cameras and keyed character and prop movement. The town and room studios apply surface finishes and lighting, then render the same assets used in the experiment. The town includes separate camera paths to and from each destination.

With Node.js, Playwright, Chromium and FFmpeg installed and the local server running, regenerate the silent movies, first frames and cast portraits.

```sh
node author/render.cjs http://127.0.0.1:8000/author/studio.html
node author/render.cjs http://127.0.0.1:8000/author/studio.html --set=blocks
node author/render.cjs http://127.0.0.1:8000/author/studio.html --set=shelf
python3 author/pack_playground.py
node author/render_playground.cjs
```

The playground packer extracts the character rigs from the three GLBs. The interactive layer loads just the current cast. The playground photographer captures all randomized arrangements for use on devices with 3D acceleration unavailable.

Use `--samples` for temporary frame sheets' source images or `--layout=wide`, `--layout=tablet` or `--layout=portrait` for a single framing. Set `CHROMIUM_PATH` or `FFMPEG_PATH` to select local executables. The participant screen layout, button treatment, Nunito typeface, daylight and meadow finish follow the Willow Valley adult pilot. Kids Law informed the town visits and read-aloud staging. Bundled library and font licenses are in [vendor](code/experiment1/pilot1/vendor).
