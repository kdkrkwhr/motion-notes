# CLAUDE.md — Motion Notes

이 저장소에서 작업하는 Claude Code를 위한 짧은 안내입니다. **규칙의 원문은 [AGENTS.md](AGENTS.md)** 이고,
레슨 제작 절차는 [skills/interactive-lesson/SKILL.md](skills/interactive-lesson/SKILL.md)에 있습니다.

## 지금 바로

```bash
python3 -m http.server 8080      # 뷰어 열기
python3 scripts/validate.py      # 레슨 검증 (필수, exit 0 이어야 함)
```

## 레슨을 만들 때

1. `skills/interactive-lesson/SKILL.md`를 읽는다. (`.claude/skills/`에 복사해 두면 `/interactive-lesson`으로 호출 가능)
2. `data/lessons/<id>.json`을 스키마에 맞춰 쓴다. 한국어, 6~10스텝, 1스텝 1변화.
3. `python3 scripts/validate.py` → 통과할 때까지 고친다.
4. `data/catalog.json`에 등록한다.
5. `python3 -m http.server 8080`에서 스텝을 끝까지 넘기며 패킷·메트릭이 실제로 변하는지 확인한다.

## 절대 하지 말 것

- **이 저장소는 Public이다.** 기업명·사내 제품/프로젝트명·내부 수치를 레슨·문서·커밋에 남기지 않는다 (규칙 원문: [AGENTS.md](AGENTS.md) "보안 · 비식별화")
- 빌드 도구·외부 CDN·프레임워크 추가 (뷰어는 의존성 없는 정적 파일이어야 한다)
- 검증을 통과시키려고 검증기를 느슨하게 바꾸기
- 사용자 레슨 삭제/카탈로그에서 제거
- 레슨 JSON에 HTML 삽입

## 자주 쓰는 위치

| 무엇 | 어디 |
| --- | --- |
| 레슨 데이터 | `data/lessons/*.json` |
| 카탈로그 | `data/catalog.json` |
| 스키마 | `schema/lesson.schema.json` |
| 렌더링·애니메이션 | `viewer/app.js` |
| 테마·레이아웃 | `viewer/styles.css` |
| 배포 | `.github/workflows/deploy.yml` |

## 응답 스타일

- 사용자에게는 한국어로 짧게. 무엇을 만들었고, 검증 결과가 어떤지, 어디서 볼 수 있는지.
- 파일 경로와 실행한 명령을 함께 적는다.
