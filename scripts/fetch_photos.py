#!/usr/bin/env python3
"""Fetch a curated set of CC-licensed Nepal photographs from Wikimedia Commons.

Usage: python3 scripts/fetch_photos.py
Writes optimised WebP files into public/images/ and a credits JSON next to them.
Only files with an explicit free licence (CC BY / CC BY-SA / CC0 / public domain)
are accepted. Attribution metadata is recorded for every image.
"""
import json
import re
import subprocess
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "images"
OUT.mkdir(parents=True, exist_ok=True)

# (slug, Wikimedia Commons search term, descriptive alt text)
WANTED = [
    ("hero-himalaya", "Annapurna mountain range Nepal sunrise", "Snow peaks of the Annapurna range at sunrise"),
    ("pokhara", "Pokhara Nepal lake mountains", "Pokhara with Phewa Lake and the Himalaya"),
    ("kathmandu", "Kathmandu city skyline Nepal temples", "Temples of Kathmandu valley"),
    ("chitwan", "Chitwan National Park Nepal", "Chitwan National Park jungle and wildlife"),
    ("lumbini", "Lumbini Nepal Buddha garden", "Lumbini, the birthplace of the Buddha"),
    ("mustang", "Upper Mustang Nepal Lo Manthang", "Lo Manthang in Upper Mustang"),
    ("everest", "Mount Everest from Nepal Kala Patthar", "Mount Everest seen from Nepal"),
    ("festival", "Nepal Indra Jatra festival Kathmandu", "Indra Jatra festival in Kathmandu"),
    ("karnali", "Rara Lake Nepal Karnali", "Rara Lake in Karnali province"),
    ("trekking", "Nepal trekking trail mountains", "A trekking trail in the Nepali Himalaya"),
]

API = "https://commons.wikimedia.org/w/api.php"
FREE = ("cc by", "cc by-sa", "cc0", "public domain", "pd-")
HEADERS = {"User-Agent": "letxNepal/1.0 (educational tourism prototype; contact: local)"}


def api(params: dict) -> dict:
    url = API + "?" + urllib.parse.urlencode(params)
    with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=30) as r:
        return json.load(r)


def strip_html(value: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", value)).strip()


def find_image(term: str) -> dict | None:
    data = api({
        "action": "query",
        "generator": "search",
        "gsrsearch": f"filetype:bitmap {term}",
        "gsrnamespace": 6,
        "gsrlimit": 12,
        "prop": "imageinfo",
        "iiprop": "url|extmetadata|size",
        "iiurlwidth": 1920,
        "format": "json",
    })
    for page in data.get("query", {}).get("pages", {}).values():
        info = (page.get("imageinfo") or [{}])[0]
        meta = info.get("extmetadata", {})
        licence = strip_html(meta.get("LicenseShortName", {}).get("value", ""))
        if not any(licence.lower().startswith(prefix) for prefix in FREE):
            continue
        width, height = info.get("width", 0), info.get("height", 0)
        if width < 1200 or height < 700:
            continue
        return {
            "title": page.get("title", ""),
            "url": info.get("thumburl") or info.get("url"),
            "source": info.get("descriptionurl", ""),
            "license": licence,
            "license_url": strip_html(meta.get("LicenseUrl", {}).get("value", "")),
            "artist": strip_html(meta.get("Artist", {}).get("value", "")),
        }
    return None


def main() -> None:
    credits = []
    for slug, term, alt in WANTED:
        found = find_image(term)
        if not found:
            print(f"SKIP {slug}: no suitable free-licensed image")
            continue
        dest = OUT / f"{slug}.webp"
        try:
            subprocess.run(
                ["curl", "-sSL", "--max-time", "60", "-o", "/tmp/photo-src", found["url"]],
                check=True,
            )
            subprocess.run(
                ["magick", "/tmp/photo-src", "-auto-orient", "-resize", "1920x1200>", 
                 "-strip", "-quality", "82", str(dest)],
                check=True,
            )
        except (subprocess.CalledProcessError, KeyError) as exc:
            print(f"SKIP {slug}: download/convert failed: {exc}")
            continue
        credits.append({
            "file": f"/images/{slug}.webp",
            "alt": alt,
            "title": found["title"],
            "source": found["source"],
            "author": found["artist"],
            "license": found["license"],
            "license_url": found["license_url"],
        })
        print(f"OK   {slug}: {found['license']} — {dest.stat().st_size // 1024} KB")
    (OUT / "credits.json").write_text(json.dumps(credits, indent=2) + "\n")
    print(f"Wrote {len(credits)} images and credits.json")


if __name__ == "__main__":
    main()
