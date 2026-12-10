#!/usr/bin/env python3
"""레슨 하나를 오프라인 단일 HTML 파일로 묶어 내보낸다.

뷰어의 CSS/JS와 레슨 JSON을 한 파일에 인라인하므로, 네트워크 없이
브라우저로 열어도 애니메이션과 스텝 전환이 그대로 동작한다.
(발표 자료, 사내 공유, 이메일 첨부용)

사용법
  python3 scripts/build_standalone.py data/lessons/outbox-distributed-lock.json
  python3 scripts/build_standalone.py data/lessons/outbox-distributed-lock.json -o dist/outbox.html
  python3 scripts/build_standalone.py --all          # 카탈로그의 모든 레슨
"""

from __future__ import annotations

import argparse
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
INDEX = ROOT / "index.html"
CSS = ROOT / "viewer" / "styles.css"
JS = ROOT / "viewer" / "app.js"
ISO_JS = ROOT / "viewer" / "isometric.js"
ATLAS_JS = ROOT / "viewer" / "atlas-visuals.js"
STORAGE_JS = ROOT / "viewer" / "storage-map.js"
CATALOG = ROOT / "data" / "catalog.json"
GLOSSARY = ROOT / "data" / "glossary.json"

ATLAS_RE = re.compile(r'<script src="viewer/atlas-visuals\.js(\?[^"]*)?" defer></script>')
ISO_RE = re.compile(r'<script src="viewer/isometric\.js(\?[^"]*)?" defer></script>')
STORAGE_RE = re.compile(r'<script src="viewer/storage-map\.js(\?[^"]*)?" defer></script>')
CSS_RE = re.compile(r'<link rel="stylesheet" href="viewer/styles\.css(\?[^"]*)?" */>')
JS_RE = re.compile(r'<script src="viewer/app\.js(\?[^"]*)?" defer></script>')


def js_safe_json(value) -> str:
    text = json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    return text.replace("</", "<\\/").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")


def build(lesson_path: pathlib.Path, out_path: pathlib.Path, title: str | None = None) -> pathlib.Path:
    for path in (INDEX, CSS, JS, ISO_JS, ATLAS_JS, STORAGE_JS, lesson_path):
        if not path.exists():
            raise SystemExit(f"필요한 파일이 없습니다: {path}")

    lesson = json.loads(lesson_path.read_text(encoding="utf-8"))
    html = INDEX.read_text(encoding="utf-8")
    css = CSS.read_text(encoding="utf-8")
    js = JS.read_text(encoding="utf-8")

    if not STORAGE_RE.search(html):
        raise SystemExit("index.html에서 viewer/storage-map.js 스크립트 태그를 찾지 못했습니다")
    storage_script = ""
    if lesson["id"] == "lsm-tree-btree":
        storage_script = "<script>\n" + STORAGE_JS.read_text(encoding="utf-8") + "\n</script>"
    html = STORAGE_RE.sub(lambda _m: storage_script, html, count=1)

    if not ATLAS_RE.search(html):
        raise SystemExit("index.html에서 viewer/atlas-visuals.js 스크립트 태그를 찾지 못했습니다")
    html = ATLAS_RE.sub(lambda _m: "<script>\n" + ATLAS_JS.read_text(encoding="utf-8") + "\n</script>", html, count=1)

    if not ISO_RE.search(html):
        raise SystemExit("index.html에서 viewer/isometric.js 스크립트 태그를 찾지 못했습니다")
    html = ISO_RE.sub(lambda _m: "<script>\n" + ISO_JS.read_text(encoding="utf-8") + "\n</script>", html, count=1)
    if not CSS_RE.search(html):
        raise SystemExit("index.html에서 viewer/styles.css 링크를 찾지 못했습니다")
    if not JS_RE.search(html):
        raise SystemExit("index.html에서 viewer/app.js 스크립트 태그를 찾지 못했습니다")

    page_title = title or f"{lesson.get('title', lesson_path.stem)} · Motion Notes"

    html = CSS_RE.sub(lambda _m: "<style>\n" + css + "\n</style>", html, count=1)
    glossary = json.loads(GLOSSARY.read_text(encoding="utf-8")) if GLOSSARY.exists() else None
    payload = (
        "<script>window.__ILS_EMBEDDED__ = {lesson: " + js_safe_json(lesson) + "};</script>\n"
        + (("<script>window.__ILS_GLOSSARY__ = " + js_safe_json(glossary) + ";</script>\n") if glossary else "")
        + "<script>\n" + js + "\n</script>"
    )
    html = JS_RE.sub(lambda _m: payload, html, count=1)
    html = html.replace("<title>Motion Notes — 움직이는 다이어그램으로 배우는 시스템</title>",
                        "<title>" + page_title + "</title>")
    html = html.replace('<body>', '<body class="embedded-page">')

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(html, encoding="utf-8")
    return out_path


def catalog_lessons() -> list[pathlib.Path]:
    if not CATALOG.exists():
        raise SystemExit("data/catalog.json 이 없습니다")
    data = json.loads(CATALOG.read_text(encoding="utf-8"))
    paths = []
    for chapter in data.get("chapters", []):
        for lesson in chapter.get("lessons", []):
            path = ROOT / lesson["path"]
            if path.exists():
                paths.append(path)
    return paths


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description="레슨을 오프라인 단일 HTML로 빌드합니다.")
    parser.add_argument("lesson", nargs="?", help="레슨 JSON 경로")
    parser.add_argument("-o", "--out", help="출력 파일 경로")
    parser.add_argument("-t", "--title", help="<title> 지정")
    parser.add_argument("--all", action="store_true", help="카탈로그의 모든 레슨을 dist/로 빌드")
    args = parser.parse_args(argv[1:])

    if args.all:
        targets = catalog_lessons()
        if not targets:
            raise SystemExit("빌드할 레슨이 없습니다")
        for path in targets:
            out = ROOT / "dist" / (path.stem + ".html")
            result = build(path, out)
            print(f"✓ {path.name} → {result.relative_to(ROOT)} ({result.stat().st_size / 1024:.0f} KB)")
        return 0

    if not args.lesson:
        parser.print_help()
        return 2

    lesson_path = pathlib.Path(args.lesson)
    if not lesson_path.is_absolute():
        lesson_path = (ROOT / lesson_path) if (ROOT / lesson_path).exists() else pathlib.Path.cwd() / lesson_path
    if not lesson_path.exists():
        raise SystemExit(f"레슨 파일이 없습니다: {args.lesson}")

    out = pathlib.Path(args.out) if args.out else ROOT / "dist" / (lesson_path.stem + ".html")
    if not out.is_absolute() and args.out:
        out = pathlib.Path.cwd() / out

    result = build(lesson_path, out, args.title)
    print(f"✓ {lesson_path.name} → {result} ({result.stat().st_size / 1024:.0f} KB)")
    print("  이 파일 하나로 오프라인에서 열립니다 (CSS/JS/데이터 인라인).")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
