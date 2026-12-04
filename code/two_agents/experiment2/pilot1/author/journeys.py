"""Rebuild the participant journeys and greetings from the town and live story sets."""
import os
import subprocess
from pathlib import Path

pilot = Path(__file__).resolve().parents[1]
renderer = pilot.parents[1] / 'experiment/pilot1/author/render_visits.cjs'
subprocess.run([os.environ.get('NODE', 'node'), str(renderer), str(pilot), '--rebuild'], check=True)
