"""Join Pilot 2's Maplewood paths to the opening and ending of each assigned take.
Run after render.cjs. FFMPEG_PATH selects a local encoder.
"""
import os
import subprocess
import sys
from pathlib import Path

pilot = Path(__file__).resolve().parents[1]
shared = pilot.parents[1] / "experiment1/pilot1/media/visits"
ff = os.environ.get("FFMPEG_PATH", "ffmpeg")
# Leave the original journey before its former story props become distinguishable.
routes = {
    "wagon": ("to-hill", 3.72), "blocks": ("to-blocks", 3.54),
    "shelf": ("to-shelf", 3.54), "picnic": ("to-picnic", 1.94),
    "puddle": ("to-puddle", 3.54), "steps": ("to-steps", 1.63),
}
sizes = {"wide": (1024, 576), "tablet": (960, 720), "portrait": (720, 960)}

def encode(*args):
    subprocess.run([ff, "-hide_banner", "-loglevel", "error", "-y", *map(str, args)], check=True)

def build(context, layout, journey, cut, condition=None):
    directory = pilot / "media/visits" / layout
    route = shared / layout / (journey + ".mp4")
    incoming = condition is None
    name = context + ("-in" if incoming else "-out-" + condition)
    movie = directory / (name + ".mp4")
    poster = movie.with_suffix(".jpg")
    film = directory / (context + "-story-" + (condition or "A") + ".mp4")
    w, h = sizes[layout]
    path = f"[0:v]trim=duration={cut},setpts=PTS-STARTPTS,scale={w}:{h},fps=24,setsar=1"
    if not incoming:
        path += ",reverse"
    if incoming:
        # Settle the last camera move into the same room, cast and props as the greetings.
        shot = f"[1:v]scale={w*2}:{h*2},zoompan=z='1.035-.00065*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s={w}x{h}:fps=24,setsar=1"
        source = ["-loop", "1", "-t", "1.8", "-i", film.with_suffix(".jpg")]
        transition = f"[path][place]xfade=transition=fade:duration=0.50:offset={cut-.50:.3f}"
    else:
        source = ["-ss", "23.50", "-i", film]
        shot = "[1:v]fps=24,setsar=1"
        transition = "[place][path]xfade=transition=fade:duration=0.48:offset=0.96"
    graph = path + "[path];" + shot + "[place];" + transition + ",format=yuv420p"
    encode("-i", route, *source, "-filter_complex", graph, "-an", "-threads", "2",
           "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-movflags", "+faststart", movie)
    encode("-i", movie, "-frames:v", "1", "-q:v", "3", poster)

if __name__ == "__main__":
    for context in sys.argv[1:] or routes:
        for layout in sizes:
            for condition in [None, "A", "B", "C"]:
                build(context, layout, *routes[context], condition)
        print(context, flush=True)
