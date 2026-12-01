#!/usr/bin/env python3
"""Motion Notes — 레슨/카탈로그 검증기.

표준 라이브러리만으로 동작합니다. (jsonschema가 설치돼 있으면 스키마 검증까지 수행)

검사 항목
  1. data/catalog.json 구조와 레슨 경로 존재 여부
  2. 레슨 JSON의 필수 필드와 타입, id/파일명 일치
  3. 노드/엣지 ID 유일성과 참조 무결성 (edge.from/to, packets.edge)
  4. 스텝 번호 1..N 연속성, 스텝별 노드/엣지/메트릭 참조
  5. 노드가 스테이지 밖으로 나가지 않는지
  6. 한 스텝 1변화 원칙(권장): 노드 상태가 전부 그대로면 경고

사용법
  python3 scripts/validate.py                # 전체 검증
  python3 scripts/validate.py --strict       # 경고도 실패로 처리
  python3 scripts/validate.py data/lessons/x.json   # 특정 레슨만
"""

from __future__ import annotations

import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CATALOG = ROOT / "data" / "catalog.json"
LESSON_DIR = ROOT / "data" / "lessons"
SCHEMA = ROOT / "schema" / "lesson.schema.json"
GLOSSARY = ROOT / "data" / "glossary.json"

STATES = {"idle", "active", "warn", "error", "ok"}
LEVELS = {"beginner", "intermediate", "advanced"}
ICONS = {
    "phone", "server", "database", "table", "queue", "chip", "lock",
    "bell", "tray", "refresh", "cloud", "user", "shield", "globe",
}
KINDS = {"sync", "async", "error", "data"}
FORMATS = {"int", "float1", "float2"}
PACKET_COLORS = {"accent", "warn", "error", "ok", "muted"}

USE_COLOR = sys.stdout.isatty()


def paint(text: str, code: str) -> str:
    if not USE_COLOR:
        return text
    return f"\033[{code}m{text}\033[0m"


class Report:
    def __init__(self) -> None:
        self.errors: list[tuple[str, str]] = []
        self.warnings: list[tuple[str, str]] = []
        self.lessons: list[dict] = []

    def err(self, where: str, msg: str) -> None:
        self.errors.append((where, msg))

    def warn(self, where: str, msg: str) -> None:
        self.warnings.append((where, msg))

    # --- 타입 도우미 ---------------------------------------------------
    def req(self, obj: dict, key: str, where: str, kind, label: str | None = None) -> bool:
        if key not in obj:
            self.err(where, f"필수 필드 누락: '{key}'")
            return False
        value = obj[key]
        if kind is int and isinstance(value, bool):
            self.err(where, f"'{key}'는 {label or '정수'}이어야 합니다 (현재 {type(value).__name__})")
            return False
        if not isinstance(value, kind):
            self.err(where, f"'{key}'는 {label or self._kind_name(kind)}이어야 합니다 (현재 {type(value).__name__})")
            return False
        return True

    @staticmethod
    def _kind_name(kind) -> str:
        if kind is str:
            return "문자열"
        if kind is int:
            return "정수"
        if kind is float:
            return "숫자"
        if kind is list:
            return "배열"
        if kind is dict:
            return "객체"
        return "올바른 타입"


def load_json(path: pathlib.Path, report: Report, where: str):
    if not path.exists():
        report.err(where, f"파일이 없습니다: {path.relative_to(ROOT)}")
        return None
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        report.err(where, f"JSON 문법 오류: {exc}")
        return None


# --------------------------------------------------------------------- catalog

def check_catalog(report: Report) -> list[dict]:
    data = load_json(CATALOG, report, "data/catalog.json")
    if data is None:
        return []

    report.req(data, "chapters", "data/catalog.json", list)
    chapters = data.get("chapters") or []
    if isinstance(chapters, list) and not chapters:
        report.err("data/catalog.json", "단원(chapters)이 하나도 없습니다")

    entries: list[dict] = []
    seen_ids: set[str] = set()
    chapter_ids: set[str] = set()

    for ci, chapter in enumerate(chapters):
        cw = f"catalog.chapters[{ci}]"
        if not isinstance(chapter, dict):
            report.err(cw, "단원은 객체여야 합니다")
            continue
        report.req(chapter, "id", cw, str)
        report.req(chapter, "title", cw, str)
        report.req(chapter, "lessons", cw, list)
        if chapter.get("track", "design") not in ("design", "technology"):
            report.err(cw, "track은 design 또는 technology여야 합니다")
        cid = chapter.get("id")
        if isinstance(cid, str):
            if cid in chapter_ids:
                report.err(cw, f"단원 id 중복: {cid}")
            chapter_ids.add(cid)

        for li, lesson in enumerate(chapter.get("lessons") or []):
            lw = f"{cw}.lessons[{li}]"
            if not isinstance(lesson, dict):
                report.err(lw, "레슨 항목은 객체여야 합니다")
                continue
            ok = True
            for key, kind in (("id", str), ("title", str), ("path", str)):
                ok = report.req(lesson, key, lw, kind) and ok
            if not ok:
                continue
            lid = lesson["id"]
            if lid in seen_ids:
                report.err(lw, f"레슨 id 중복: {lid}")
            seen_ids.add(lid)

            level = lesson.get("level")
            if level is not None and level not in LEVELS:
                report.err(lw, f"level은 {sorted(LEVELS)} 중 하나여야 합니다 (현재 {level!r})")
            minutes = lesson.get("minutes")
            if minutes is not None and (not isinstance(minutes, int) or isinstance(minutes, bool) or not 2 <= minutes <= 90):
                report.err(lw, "minutes는 2~90 사이 정수여야 합니다")

            path = (ROOT / lesson["path"]).resolve()
            if not path.exists():
                report.err(lw, f"레슨 파일이 없습니다: {lesson['path']}")
                continue
            if path.stem != lid:
                report.err(lw, f"카탈로그 id '{lid}'와 파일명 '{path.stem}'이 다릅니다")
            entries.append({"where": lw, "entry": lesson, "path": path, "track": chapter.get("track", "design")})
    return entries


# ---------------------------------------------------------------------- lesson

def check_lesson(path: pathlib.Path, where: str, report: Report, track: str | None = None) -> None:
    data = load_json(path, report, where)
    if data is None:
        return

    # 1) 최상위 필드
    for key, kind in (
        ("id", str), ("title", str), ("subtitle", str), ("summary", str),
        ("level", str), ("minutes", int), ("stage", dict), ("metrics", list), ("steps", list),
    ):
        report.req(data, key, where, kind)

    lid = data.get("id")
    if isinstance(lid, str) and lid != path.stem:
        report.err(where, f"id '{lid}'가 파일명 '{path.stem}'과 다릅니다")
    if data.get("level") not in LEVELS:
        report.err(where, f"level은 {sorted(LEVELS)} 중 하나여야 합니다 (현재 {data.get('level')!r})")

    for key in ("title", "subtitle", "summary"):
        value = data.get(key)
        if isinstance(value, str) and not value.strip():
            report.err(where, f"'{key}'가 비어 있습니다")

    if track == "technology" or "opening" in data:
        check_opening(data.get("opening"), f"{where}.opening", report)

    tags = data.get("tags", [])
    if tags is not None:
        if not isinstance(tags, list) or any(not isinstance(t, str) for t in tags):
            report.err(where, "tags는 문자열 배열이어야 합니다")
        elif len(set(tags)) != len(tags):
            report.err(where, "tags에 중복이 있습니다")

    node_by_id, edge_by_id = check_stage(data.get("stage"), f"{where}.stage", report)

    # 3) 메트릭 정의
    metric_ids: set[str] = set()
    metrics = data.get("metrics") or []
    if isinstance(metrics, list) and not 1 <= len(metrics) <= 5:
        report.err(f"{where}.metrics", "메트릭은 1~5개가 적당합니다")
    for i, metric in enumerate(metrics):
        mw = f"{where}.metrics[{i}]"
        if not isinstance(metric, dict):
            report.err(mw, "메트릭은 객체여야 합니다")
            continue
        ok = True
        for key, kind in (("id", str), ("label", str), ("unit", str), ("format", str), ("max", (int, float))):
            ok = report.req(metric, key, mw, kind) and ok
        if not ok:
            continue
        mid = metric["id"]
        if mid in metric_ids:
            report.err(mw, f"메트릭 id 중복: {mid}")
        metric_ids.add(mid)
        if metric["format"] not in FORMATS:
            report.err(mw, f"format은 {sorted(FORMATS)} 중 하나여야 합니다")
        if metric["betterWhen"] not in ("lower", "higher"):
            report.err(mw, "betterWhen은 'lower' 또는 'higher'여야 합니다")
        if metric["max"] <= 0:
            report.err(mw, "max는 0보다 커야 합니다")

    # 4) 스텝
    steps = data.get("steps") or []
    if not isinstance(steps, list):
        steps = []
    count = len(steps)
    if count and not 3 <= count <= 16:
        report.err(f"{where}.steps", f"스텝은 3~16개여야 합니다 (현재 {count}개)")
    if count and not 6 <= count <= 10:
        report.warn(f"{where}.steps", f"권장 스텝 수(6~10)를 벗어났습니다 (현재 {count}개)")

    check_steps(steps, f"{where}.steps", report, node_by_id, edge_by_id, metric_ids)
    report.lessons.append({"id": data.get("id"), "path": path, "steps": count})


# ------------------------------------------------------------------ glossary

def check_glossary(report: Report, lessons: dict[str, int], enabled: bool = True) -> None:
    """data/glossary.json — 용어 참조 무결성 검사.

    lessons: {lessonId: step count} (카탈로그에 등록된 레슨만)
    """
    where = "data/glossary.json"
    if not GLOSSARY.exists():
        if enabled:
            report.err(where, "용어 사전 파일이 없습니다 (뷰어의 '용어 사전' 버튼이 숨겨집니다)")
        return
    data = load_json(GLOSSARY, report, where)
    if data is None:
        return
    if not report.req(data, "terms", where, list, "목록"):
        return
    if not data["terms"]:
        report.warn(where, "용어가 하나도 없습니다")
    if "version" in data and not isinstance(data["version"], int):
        report.err(where, "version은 정수여야 합니다")
    if "updated" in data and not isinstance(data["updated"], str):
        report.err(where, "updated는 문자열이어야 합니다")

    seen_terms: dict[str, int] = {}
    covered: dict[str, set[int]] = {}
    for i, term in enumerate(data["terms"]):
        tw = f"{where}.terms[{i}]"
        if not isinstance(term, dict):
            report.err(tw, "용어 항목은 객체여야 합니다")
            continue
        ok = True
        for key, kind, label in (("term", str, "용어"), ("shortDef", str, "한 줄 설명"), ("detail", str, "설명")):
            ok = report.req(term, key, tw, kind, label) and ok
        if not ok:
            continue
        name = term["term"].strip()
        if not name:
            report.err(tw, "'term'이 비어 있습니다")
            continue
        key = name.lower()
        if key in seen_terms:
            report.err(tw, f"용어 중복: {name!r} (terms[{seen_terms[key]}])")
        else:
            seen_terms[key] = i
        if len(term["shortDef"].strip()) < 4:
            report.err(tw, "shortDef가 너무 짧습니다 (4자 이상)")
        if len(term["shortDef"]) > 90:
            report.warn(tw, f"shortDef가 깁니다 ({len(term['shortDef'])}자) — 한 줄로 줄여 주세요")
        if len(term["detail"].strip()) < 10:
            report.err(tw, "detail이 너무 짧습니다 (10자 이상)")
        if not isinstance(term.get("aliases", []), list) or any(not isinstance(a, str) for a in term.get("aliases", [])):
            report.err(tw, "aliases는 문자열 배열이어야 합니다")

        refs = term.get("lessons")
        if not isinstance(refs, list) or not refs:
            report.err(tw, "'lessons'는 최소 1개 이상의 레슨·스텝 참조여야 합니다")
            continue
        seen_refs: set[tuple[str, int]] = set()
        for j, ref in enumerate(refs):
            rw = f"{tw}.lessons[{j}]"
            if not isinstance(ref, dict):
                report.err(rw, "참조는 {lessonId, step} 객체여야 합니다")
                continue
            lid = ref.get("lessonId")
            step = ref.get("step")
            if lid not in lessons:
                report.err(rw, f"카탈로그에 없는 레슨을 가리킵니다: {lid!r}")
                continue
            if not isinstance(step, int) or isinstance(step, bool) or not 1 <= step <= lessons[lid]:
                report.err(rw, f"{lid}의 스텝 범위를 벗어났습니다: step={step!r} (1~{lessons[lid]})")
                continue
            if (lid, step) in seen_refs:
                report.err(rw, f"같은 레슨·스텝이 중복됩니다: {lid}/{step}")
            seen_refs.add((lid, step))
            covered.setdefault(lid, set()).add(step)

    for lid, total in lessons.items():
        missing = [n for n in range(1, total + 1) if n not in covered.get(lid, set())]
        if missing:
            report.warn(where, f"{lid} 스텝 {', '.join(map(str, missing))}에 연결된 용어가 없습니다")


# ----------------------------------------------------------------- schema check

def check_schema(report: Report, paths: list[pathlib.Path]) -> None:
    try:
        import jsonschema  # type: ignore
    except ImportError:
        print(paint("ℹ jsonschema 패키지가 없어 JSON Schema 검증은 건너뜁니다 (pip install jsonschema)", "90"))
        return
    schema = load_json(SCHEMA, report, "schema/lesson.schema.json")
    if schema is None:
        return
    for path in paths:
        try:
            instance = json.loads(path.read_text(encoding="utf-8"))
            jsonschema.validate(instance=instance, schema=schema)
        except Exception as exc:  # noqa: BLE001 - 검증 실패는 모두 보고
            report.err(str(path.relative_to(ROOT)), f"스키마 위반: {exc}")


def check_stage(stage, where: str, report: Report) -> tuple[dict, dict]:
    if not isinstance(stage, dict):
        report.err(where, "stage는 객체여야 합니다")
        return {}, {}
    width = stage.get("width")
    height = stage.get("height")
    if not isinstance(width, int) or isinstance(width, bool) or width <= 0:
        report.err(f"{where}", "width는 양의 정수여야 합니다")
        width = 1400
    if not isinstance(height, int) or isinstance(height, bool) or height <= 0:
        report.err(f"{where}", "height는 양의 정수여야 합니다")
        height = 760

    nodes = stage.get("nodes")
    edges = stage.get("edges")
    if not isinstance(nodes, list):
        report.err(f"{where}", "nodes 배열이 필요합니다")
        nodes = []
    if not isinstance(edges, list):
        report.err(f"{where}", "edges 배열이 필요합니다")
        edges = []

    node_by_id: dict[str, dict] = {}
    for i, node in enumerate(nodes):
        nw = f"{where}.nodes[{i}]"
        if not isinstance(node, dict):
            report.err(nw, "노드는 객체여야 합니다")
            continue
        ok = True
        for key, kind in (("id", str), ("label", str), ("icon", str), ("x", int), ("y", int)):
            ok = report.req(node, key, nw, kind) and ok
        if not ok:
            continue
        nid = node["id"]
        if nid in node_by_id:
            report.err(nw, f"노드 id 중복: {nid}")
        node_by_id[nid] = node
        if node["icon"] not in ICONS:
            report.err(nw, f"지원하지 않는 icon: {node['icon']!r} (가능: {', '.join(sorted(ICONS))})")
        if not str(node["label"]).strip():
            report.err(nw, "label이 비어 있습니다")
        w = node.get("w", 170)
        h = node.get("h", 92)
        if not isinstance(w, int) or isinstance(w, bool) or not 80 <= w <= 320:
            report.err(nw, "w는 80~320 사이 정수여야 합니다")
            w = 170
        if not isinstance(h, int) or isinstance(h, bool) or not 52 <= h <= 160:
            report.err(nw, "h는 52~160 사이 정수여야 합니다")
            h = 92
        if node["x"] < 0 or node["y"] < 0 or node["x"] + w > width or node["y"] + h > height:
            report.err(nw, f"노드가 스테이지({width}×{height}) 밖으로 나갑니다: x={node['x']}, y={node['y']}, w={w}, h={h}")

    # 노드 겹침 (경고)
    node_list = list(node_by_id.values())
    for i in range(len(node_list)):
        for j in range(i + 1, len(node_list)):
            a, b = node_list[i], node_list[j]
            aw, ah = a.get("w", 170), a.get("h", 92)
            bw, bh = b.get("w", 170), b.get("h", 92)
            if a["x"] < b["x"] + bw and b["x"] < a["x"] + aw and a["y"] < b["y"] + bh and b["y"] < a["y"] + ah:
                report.warn(where, f"노드가 겹칩니다: '{a['id']}' ↔ '{b['id']}'")

    edge_by_id: dict[str, dict] = {}
    for i, edge in enumerate(edges):
        ew = f"{where}.edges[{i}]"
        if not isinstance(edge, dict):
            report.err(ew, "엣지는 객체여야 합니다")
            continue
        ok = True
        for key, kind in (("id", str), ("from", str), ("to", str)):
            ok = report.req(edge, key, ew, kind) and ok
        if not ok:
            continue
        eid = edge["id"]
        if eid in edge_by_id:
            report.err(ew, f"엣지 id 중복: {eid}")
        edge_by_id[eid] = edge
        for end in ("from", "to"):
            if edge[end] not in node_by_id:
                report.err(ew, f"{end}가 존재하지 않는 노드를 가리킵니다: {edge[end]!r}")
        if edge["from"] == edge["to"]:
            report.err(ew, "자기 자신을 가리키는 엣지입니다")
        if edge.get("kind") is not None and edge["kind"] not in KINDS:
            report.err(ew, f"kind는 {sorted(KINDS)} 중 하나여야 합니다")
        curve = edge.get("curve")
        if curve is not None:
            pts = curve.get("c1"), curve.get("c2")
            if not all(isinstance(p, list) and len(p) == 2 and all(isinstance(v, (int, float)) for v in p) for p in pts):
                report.err(ew, "curve.c1/c2는 [x, y] 숫자 쌍이어야 합니다")

    return node_by_id, edge_by_id


def check_opening(opening, where: str, report: Report) -> None:
    if not isinstance(opening, dict):
        report.err(where, "기술 도감에 움직이는 도입 장면이 필요합니다")
        return
    signal = opening.get("signal")
    if not isinstance(signal, str) or not 4 <= len(signal.strip()) <= 32:
        report.err(where, "signal은 무대에 표시할 4~32자의 결과여야 합니다")
    scene = opening.get("scene")
    if not isinstance(scene, dict):
        report.err(where, "scene은 객체여야 합니다")
        return
    title = scene.get("title")
    if not isinstance(title, str) or not 4 <= len(title.strip()) <= 24:
        report.err(where, "scene.title은 4~24자여야 합니다")
    nodes, edges = check_stage(opening.get("stage"), f"{where}.stage", report)
    if not 2 <= len(nodes) <= 4 or not 1 <= len(edges) <= 4:
        report.err(where, "도입은 노드 2~4개와 경로 1~4개로 구성합니다")
    check_steps([{**scene, "n": 0, "metrics": {}}], f"{where}.scene", report, nodes, edges, set(), opening=True)


def check_steps(steps: list, where: str, report: Report, node_by_id: dict, edge_by_id: dict,
                metric_ids: set[str], opening: bool = False) -> None:
    prev_states: dict[str, str] = {}
    for i, step in enumerate(steps):
        sw = where if opening else f"{where}[{i + 1}]"
        expected = 0 if opening else i + 1
        if not isinstance(step, dict):
            report.err(sw, "스텝은 객체여야 합니다")
            continue
        ok = True
        for key, kind in (
            ("n", int), ("title", str), ("subtitle", str), ("narrative", str),
            ("keyIdea", str), ("nodes", dict), ("edges", dict), ("packets", list), ("metrics", dict),
        ):
            ok = report.req(step, key, sw, kind) and ok
        if not ok:
            continue

        if step["n"] != expected:
            report.err(sw, f"스텝 번호가 연속적이지 않습니다: n={step['n']} (기대값 {expected})")
        for key in ("title", "narrative", "keyIdea"):
            if not str(step[key]).strip():
                report.err(sw, f"'{key}'가 비어 있습니다")
        if "shortTitle" in step:
            short_title = step["shortTitle"]
            if not isinstance(short_title, str) or not 2 <= len(short_title.strip()) <= 16 or short_title.strip() != short_title or len(short_title.splitlines()) != 1:
                report.err(sw, "shortTitle은 앞뒤 공백이나 줄바꿈 없이 2~16자여야 합니다")
        if len(step["narrative"]) < 20:
            report.err(sw, "narrative가 너무 짧습니다 (20자 이상)")

        learn = step.get("learn", None if opening else [])
        if learn is not None:
            if not isinstance(learn, list) or any(not isinstance(t, str) for t in learn):
                report.err(sw, "learn은 문자열 배열이어야 합니다")
            elif not 1 <= len(learn) <= 6:
                report.err(sw, "learn은 1~6개 항목이어야 합니다")

        seen_nodes: set[str] = set()
        for nid, st in step["nodes"].items():
            if nid not in node_by_id:
                report.err(sw, f"존재하지 않는 노드 상태: {nid!r}")
            if st not in STATES:
                report.err(sw, f"노드 '{nid}'의 상태 {st!r}는 허용되지 않습니다 {sorted(STATES)}")
            if nid in seen_nodes:
                report.err(sw, f"노드 상태 중복 키: {nid}")
            seen_nodes.add(nid)

        for eid, st in step["edges"].items():
            if eid not in edge_by_id:
                report.err(sw, f"존재하지 않는 엣지 상태: {eid!r}")
            if st not in STATES:
                report.err(sw, f"엣지 '{eid}'의 상태 {st!r}는 허용되지 않습니다 {sorted(STATES)}")

        missing = [nid for nid in node_by_id if nid not in step["nodes"]]
        if missing and i == 0:
            report.warn(sw, f"상태가 지정되지 않은 노드(이전 값 유지): {', '.join(missing[:6])}")

        for j, packet in enumerate(step["packets"]):
            pw = f"{sw}.packets[{j}]"
            if not isinstance(packet, dict):
                report.err(pw, "패킷은 객체여야 합니다")
                continue
            if packet.get("edge") not in edge_by_id:
                report.err(pw, f"존재하지 않는 엣지를 가리킵니다: {packet.get('edge')!r}")
            for key, lo, hi in (("count", 1, 10), ("duration", 300, 9000)):
                value = packet.get(key)
                if value is not None and (not isinstance(value, int) or isinstance(value, bool) or not lo <= value <= hi):
                    report.err(pw, f"{key}는 {lo}~{hi} 사이 정수여야 합니다")
            if packet.get("direction") not in (None, "forward", "reverse"):
                report.err(pw, "direction은 'forward' 또는 'reverse'여야 합니다")
            if packet.get("color") not in ({None} | PACKET_COLORS):
                report.err(pw, f"color는 {sorted(PACKET_COLORS)} 중 하나여야 합니다")

        for mid, value in step["metrics"].items():
            if mid not in metric_ids:
                report.err(sw, f"정의되지 않은 메트릭: {mid!r}")
            if not isinstance(value, (int, float)) or isinstance(value, bool) or value < 0:
                report.err(sw, f"메트릭 '{mid}' 값은 0 이상의 숫자여야 합니다 (현재 {value!r})")
        if opening and not step["packets"]:
            report.err(sw, "도입 장면에는 움직이는 패킷이 하나 이상 필요합니다")
        absent = [m for m in metric_ids if m not in step["metrics"]]
        if absent:
            report.warn(sw, f"값이 없는 메트릭: {', '.join(absent)}")

        for nid in step.get("highlights", []) or []:
            if nid not in node_by_id:
                report.err(sw, f"highlight가 존재하지 않는 노드를 가리킵니다: {nid!r}")

        for j, callout in enumerate(step.get("callouts", []) or []):
            cw = f"{sw}.callouts[{j}]"
            if not isinstance(callout, dict):
                report.err(cw, "callout은 객체여야 합니다")
                continue
            if callout.get("node") not in node_by_id:
                report.err(cw, f"존재하지 않는 노드를 가리킵니다: {callout.get('node')!r}")
            if not isinstance(callout.get("text"), str) or not callout["text"].strip():
                report.err(cw, "text가 비어 있습니다")

        dwell = step.get("dwell")
        if dwell is not None and (not isinstance(dwell, int) or isinstance(dwell, bool) or not 2500 <= dwell <= 30000):
            report.err(sw, "dwell은 2500~30000 사이 정수여야 합니다")

        # 1스텝 1변화 원칙 (경고)
        if i > 0 and prev_states:
            current = {nid: st for nid, st in step["nodes"].items() if st != "idle"}
            if current == prev_states:
                report.warn(sw, "이전 스텝과 노드 상태가 완전히 같습니다 (1스텝 1변화 원칙)")
        prev_states = {nid: st for nid, st in step["nodes"].items() if st != "idle"}

# ----------------------------------------------------------------------- main

def main(argv: list[str]) -> int:
    strict = "--strict" in argv
    targets = [a for a in argv[1:] if not a.startswith("-")]

    report = Report()

    if targets:
        paths = []
        for target in targets:
            p = (ROOT / target).resolve() if not pathlib.Path(target).is_absolute() else pathlib.Path(target)
            paths.append(p)
        for p in paths:
            where = str(p.relative_to(ROOT)) if ROOT in p.parents else str(p)
            check_lesson(p, where, report)
        catalog_entries = []
    else:
        catalog_entries = check_catalog(report)
        for item in catalog_entries:
            rel = str(item["path"].relative_to(ROOT))
            check_lesson(item["path"], rel, report, item["track"])
        # 카탈로그에 없는 레슨 파일
        listed = {item["path"].resolve() for item in catalog_entries}
        for path in sorted(LESSON_DIR.glob("*.json")):
            if path.resolve() not in listed:
                report.warn(str(path.relative_to(ROOT)), "카탈로그에 등록되지 않은 레슨입니다")
        step_counts: dict[str, int] = {}
        for item in catalog_entries:
            data = load_json(item["path"], report, str(item["path"])) or {}
            step_counts[item["entry"]["id"]] = len(data.get("steps") or [])
        check_glossary(report, step_counts)
        paths = [item["path"] for item in catalog_entries]
        if paths:
            check_schema(report, paths)

    for where, msg in report.warnings:
        print(paint("WARN ", "33") + paint(f"{where}: {msg}", "33"))
    for where, msg in report.errors:
        print(paint("ERROR ", "31") + paint(f"{where}: {msg}", "31"))

    print()
    if GLOSSARY.exists():
        try:
            terms = json.loads(GLOSSARY.read_text(encoding="utf-8")).get("terms", [])
            print("용어 " + paint(str(len(terms)), "36") + "개 · data/glossary.json")
        except Exception:  # noqa: BLE001
            pass
    if report.lessons:
        total_steps = sum(l["steps"] for l in report.lessons)
        print("레슨 " + paint(str(len(report.lessons)), "36") + f"개 · 스텝 {total_steps}개")
        for lesson in report.lessons:
            rel = lesson["path"].relative_to(ROOT)
            print(f"  · {lesson['id']:<28} {lesson['steps']:>2} steps   {rel}")
    print()

    if report.errors:
        print(paint(f"✗ 검증 실패 — 오류 {len(report.errors)}개, 경고 {len(report.warnings)}개", "31;1"))
        return 1
    if strict and report.warnings:
        print(paint(f"✗ --strict: 경고 {len(report.warnings)}개를 오류로 처리합니다", "31;1"))
        return 1
    print(paint(f"✓ 검증 통과 — 경고 {len(report.warnings)}개", "32;1"))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
