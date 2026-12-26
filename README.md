# ABYSS FRONTIER

잠수정을 몰고 심해로 내려가 작살로 생물을 사냥하고 유물을 모아 연구기지로 돌아오는 가로 화면 2D 픽셀 아트 게임. 현재 1단계(탐사 맵 1개, 약 600m) 버전.

## 실행

브라우저에서 `index.html`을 바로 열면 그림을 읽지 못할 수 있다. 이 폴더에서 아래 명령을 실행하고 http://localhost:8000 을 연다.

    python -m http.server 8000

## 조작

| 동작 | 폰 | 키보드 |
|---|---|---|
| 이동 | 왼쪽 화면 밀기 | 방향키, WASD |
| 작살 | 작살 버튼(누르고 있으면 연사) | Space |
| 전기 충격 | 전기 버튼 | R |
| 채집 | 채집 버튼 | E |
| 소나 | 소나 버튼 | Q |
| 조명 | 조명 버튼 | F |
| 회피와 가속 | 회피 버튼. 누르고 있으면 가속 | 왼쪽 Shift |

## 파일

- `index.html` 화면 구성과 UI 스타일
- `game.js` 조작, 생물 행동, 조명, 기지. 강화 수치는 맨 위 `UP`, 생물 정보는 `SP`
- `world.js` 지형 생성
- `art.js` 생물 유영 동작과 코드로 그린 그림
- `ui.js` 화면 아이콘(벡터)
- `sound.js` 음악과 효과음
- `subs.png` 잠수정 3종, `creatures.png` 생물 22종, `reef.png` 산호·해초·바위, `light.png` 얕은 바다 배경

글꼴은 Pretendard이며 SIL Open Font License를 따른다(`OFL.txt`).
