# Causal chain law

[Experiment 1, Pilot 1](code/experiment1/pilot1) is an adult pilot draft based on the hill-and-wagon scenario. Three 18-second films share the cast, camera cuts, setup, and outcome. The action that sets the wagon rolling varies between participants.

![Leo pulling his wagon uphill](code/experiment1/pilot1/media/hill.jpg)

## Review the films

Open [the local film reviewer](code/experiment1/pilot1/review.html) from a clone of this repository. Choose **Careless**, **Accidental**, or **Intentional**. The buttons below the player jump to Leo's release, Maya's approach, the contact, the roll, and Sam's fall. [The participant entry](code/experiment1/pilot1/index.html) opens the jsPsych draft. Both pages work directly from disk in a browser that supports H.264 video.

| Character | Visual cues | Role |
| --- | --- | --- |
| Leo | Forward-facing red baseball cap and teal jacket | Pulls the wagon uphill, releases the handle, and walks away. |
| Maya | Two hair puffs and rust overalls | Reads and bumps the wagon, trips over a stone into it, or stops and pushes with both hands. |
| Sam | Copper hair and a yellow striped sweater | Looks up at a cloud, is struck by the wagon, and sits holding a knee. |

The original cast includes Leo, who is East Asian, Maya, who is Black, and Sam, who is white. Each plays the same role in all three films. The unrestrained wagon creeps forward when Leo lets go. The full downhill roll begins after Maya makes contact. The aftermath is brief and non-graphic.

## Adult pilot draft

Each new run randomly selects one of the three conditions with equal probability. The participant sees the named cast, watches one silent movie, and can optionally answer “What happened in the film?” The recall item is a provisional check on what the animation communicates. Study measures for causal judgment and responsibility are still open.

Playback can pause. Continue becomes available after the film ends. Refreshing the same browser tab resumes the current stage and assignment when session storage is available. On the finish screen, **Download responses** saves a JSON record with a random session ID, version, condition, media filename, completed viewings, response, and stage times in milliseconds. The draft stores the session in the browser tab. Recruitment, consent, and central response collection are pending.

## Edit the animation

[Orchard Hill.blend](code/experiment1/pilot1/author/Orchard%20Hill.blend) contains the cast, terrain, wagon, hand and leg animation, and animated camera. The timeline runs at 24 fps. The careless take occupies frames 0–431, accidental 432–863, and intentional 864–1295. Timeline markers identify the main beats of each take. All three use the same wagon movement and impact timing.

The Zorp workflow is used here with an animated Blender export. Three.js plays the exported GLB with its camera, and jsPsych presents silent H.264 renders of that scene. The participant and reviewer use the same local movies. The following commands start in `code/experiment1/pilot1`.

- To inspect poses interactively, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [the Three.js studio](http://127.0.0.1:8000/author/studio.html). Choose a take, pause, and scrub.
- To regenerate the Blender file and GLB from the procedural source, run `blender -b --python-exit-code 1 -P author/build_scene.py` with Blender 4.5 LTS. This replaces both generated files. To keep manual Blender changes, export the edited file to `author/orchard.glb` with cameras and active actions merged as a single animation on the full timeline.
- With Node.js, Playwright, Chromium, and FFmpeg available, run `node author/render.cjs http://127.0.0.1:8000/author/studio.html` while the server is running. The renderer writes the three movies and character portraits to `media/`. Use `--samples` to inspect selected frames in a temporary folder. Set `CHROMIUM_PATH` or `FFMPEG_PATH` to select local executables.

The Three.js, glTF loader, jsPsych, and Nunito files are bundled with the licenses in [vendor](code/experiment1/pilot1/vendor).
