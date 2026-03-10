# 🎡 마블 룰렛 추첨 시스템 v2 (Marble Roulette System v2)

본 프로젝트는 **Haneul-Tech**의 행사 현장 중계를 위한 **물리 엔진 기반 마블 룰렛 추첨 시스템**입니다. React와 고성능 물리 엔진인 Planck.js를 결합하여 역동적이고 공정한 추첨 경험을 제공합니다.

---

## 🚀 주요 특징

- **실시간 물리 시뮬레이션**: `planck.js` (Box2D 포팅 버전)를 사용하여 구슬의 충돌, 중력, 탄성을 사실적으로 계산합니다.
- **중계용 디스플레이 시스템**: 행사장의 TV 및 프로젝터 송출을 위한 최적화된 레이아웃을 제공합니다.
- **참가자 관리**: 실시간으로 참가자 명단과 구슬 개수를 설정하고 즉시 화면에 반영합니다.
- **라우팅 시스템**: 대기 화면(`/display/wait`), 추첨 화면(`/display/draw`) 등 용도별 URL 경로를 지원합니다.
- **Vercel 배포 최적화**: SPA 라우팅 지원을 위한 설정이 포함되어 있습니다.

---

## 🛠 기술 스택

### Frontend
- **Framework**: React 19 (Vite)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v3
- **Routing**: React Router v7

### Physics & Engine
- **Physics Engine**: Planck.js (Box2D-based)
- **Rendering**: HTML5 Canvas API

---

## 📍 서비스 경로 (Routing)

| 경로 | 역할 | 주요 표시 요소 |
| :--- | :--- | :--- |
| `/display` | **중계 메인** | 시스템 연결 상태 및 종합 안내 (읽기 전용) |
| `/display/wait` | **대기 화면** | 이벤트 정보, 실시간 시계, 참여 통계 애니메이션 |
| `/display/draw` | **추첨 화면** | 마블 룰렛 게임 본체 및 실시간 우승자 판독 |

---

## 📂 프로젝트 구조

```text
src/
├── components/      # 주요 UI 컴포넌트 및 페이지 구성 요소
├── engine/          # Planck.js 기반 물리 엔진 로직 (GameEngine.ts)
├── data/            # 맵 데이터 (maps.ts) 및 상수 정의
├── types/           # TypeScript 인터페이스 및 타입 정의
├── App.tsx          # 라우팅 설정
└── main.tsx         # 엔트리 포인트
```

---

## 💻 시작하기

### 설치 및 실행
```bash
npm install
npm run dev
```

---

## 📄 라이선스

Copyright © 2026 Haneul-Tech. All rights reserved.
