"""Build the bundled, attributed text subset from a wger exerciseinfo API JSON array.
Usage: python3 scripts/build-exercise-information.py /path/to/wger-exerciseinfo.json
Review the explicit mappings and license metadata before updating the bundle.
"""
import html
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
catalogue = json.loads((root / "src/features/exercises/catalogue/starter.json").read_text())["exercises"]
# Names are the stable RepStack catalogue names. IDs identify reviewed wger exercises.
matches = {
    "Barbell Bench Press": 73, "Incline Dumbbell Press": 537,
    "Dumbbell Bench Press": 75, "Machine Chest Press": 379, "Cable Fly": 1689,
    "Barbell Row": 1698, "Seated Cable Row": 1117, "Lat Pulldown": 1510,
    "Chest-Supported Dumbbell Row": 1283, "Single-Arm Dumbbell Row": 81,
    "Back Squat": 615, "Front Squat": 257, "Leg Press": 371,
    "Leg Extension": 369, "Romanian Deadlift": 1700, "Dumbbell Lunge": 1651, "Standing Calf Raise": 622,
    "Overhead Press": 566, "Dumbbell Shoulder Press": 567, "Dumbbell Lateral Raise": 348,
    "Reverse Cable Fly": 1709, "Dumbbell Curl": 92, "Barbell Curl": 91,
    "Cable Triceps Pushdown": 1185, "Dumbbell Triceps Extension": 211,
    "Barbell Hip Thrust": 294,
    "Cable Crunch": 173, "Machine Crunch": 172, "Seated Calf Raise": 590,
}
# Unmatched entries remain available without licensed execution cues.
source = {e["id"]: e for e in json.loads(Path(sys.argv[1]).read_text())}
licenses = {1: ("CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0/"),
            2: ("CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"),
            3: ("CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/"),
            4: ("CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/")}

def plain_lines(text):
    text = html.unescape(text)
    text = re.sub(r'<[^>]*>', '', text)
    text = re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', text)
    text = re.sub(r'https?://\S+', '', text)
    lines = []
    for line in text.splitlines():
        line = re.sub(r'^\s*(?:#{1,6}\s*|[-*+]\s+|\d+[.)]\s*)', '', line)
        line = re.sub(r'\*\*|__|\*|\x60', '', line).strip()
        if line and line not in ('.', '-', 'Execution', 'How to Perform It'):
            lines.append(line)
    return lines

adaptations = json.loads((root / "scripts/exercise-cue-adaptations.json").read_text())
out = {}
for item in catalogue:
    if item["name"] not in matches:
        continue
    e = source[matches[item["name"]]]
    t = next(t for t in e["translations"] if t["language"] == 2)
    if t["license"] not in licenses or e["license"]["id"] not in licenses:
        raise ValueError("Unsupported license")
    lines = plain_lines(t["description_source"])
    authors = list(dict.fromkeys([t["license_author"], *t["author_history"]]))
    authors = [a for a in authors if a]
    if not authors or not lines or not e["license_author"]:
        raise ValueError(f"Missing attribution or text: {item['name']}")
    out[item["id"]] = {
        "sourceName": t["name"], "sourceUrl": f"https://wger.de/api/v2/exerciseinfo/{e['id']}/",
        "authors": authors, "license": licenses[t["license"]][0], "licenseUrl": licenses[t["license"]][1],
        "metadataAuthor": e["license_author"], "metadataLicense": licenses[e["license"]["id"]][0],
        "metadataLicenseUrl": licenses[e["license"]["id"]][1],
        "primaryMuscles": [m["name_en"] or m["name"] for m in e["muscles"] if m["name_en"] or m["name"]],
        "secondaryMuscles": [m["name_en"] or m["name"] for m in e["muscles_secondary"] if m["name_en"] or m["name"]],
        "notes": adaptations[str(e["id"])],
    }
(root / "src/features/exercises/catalogue/information.json").write_text(
    json.dumps(out, ensure_ascii=False, indent=2) + "\n")
