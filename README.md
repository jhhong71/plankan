# 플랜칸 PlanKan

> 큰 목표도 한 칸부터.

목표의 크기와 복잡도에 따라 **3×3 · 9×9 · 자유형 · 사용자 정의** 계획표를 선택하고, 목표를 세부 행동으로 구조화하여 실행 현황까지 관리하는 웹 계획 도구입니다.

로그인 없이 즉시 사용하며, 모든 데이터는 브라우저의 IndexedDB에 저장됩니다.

## 실행 방법

```bash
npm install      # 최초 1회
npm run dev      # 개발 서버 (http://localhost:5173)
npm run build    # 프로덕션 빌드 (dist/)
npm run preview  # 빌드 결과 미리보기
npm run lint     # oxlint 검사
```

## 기술 스택

React 19 · TypeScript · Vite · Tailwind CSS v4 · Zustand · Dexie.js(IndexedDB) · dnd-kit · html-to-image · jsPDF · Lucide React

## 주요 기능

- **템플릿 4종**: 3×3 빠른 계획 / 9×9 만다라트 / 자유형 / 사용자 정의(2×2~12×12)
- **9×9 연동**: 중앙 핵심 목표와 외곽 영역 중심이 `linkedGoalId`로 동기화(제목·설명·상태·진행률·색상·태그)
- **3×3 → 9×9 확장**: 미리보기 확인 후 변환, 실행 취소 가능
- **셀 상세 편집**: 상태·진행률(자동/수동)·시작/마감일·우선순위·색상 분류·태그·체크리스트·메모
- **자동 진행률**: 하위 목표 완료율로 상위 목표 진행률 자동 계산
- **자동 저장** + 저장 상태 표시, **실행 취소/다시 실행**
- **모바일 대응**: 전체 / 집중(3×3 확대) / 목록 보기, 하단 바텀시트 편집
- **내보내기**: PNG · PDF · JSON · CSV, **JSON 가져오기**
- **다크 모드**, 키보드 이동(방향키·Tab·Enter·Esc)

## 폴더 구조

```
src/
├─ app/          라우터 · 앱 셸
├─ pages/        Home · New · BoardEditor · Dashboard
├─ components/   board · editor · template · common
├─ stores/       boardStore · uiStore · historyStore
├─ db/           Dexie 데이터베이스 · 저장소
├─ services/     export · import · boardConvert
├─ utils/        mandalart · progress · grid · board-factory
├─ constants/    templates · categories
└─ types/        board (데이터 모델)
```

## 데이터 저장

- MVP는 백엔드 없이 **IndexedDB**(Dexie)에 저장 — 새로고침 후에도 유지
- JSON 내보내기/가져오기로 백업 및 이전 가능
