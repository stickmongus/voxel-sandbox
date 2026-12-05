# Voxel Survival v23.0 — 24시간 상시 전용 서버

내 PC가 꺼져 있어도 월드가 항상 열려 있고 자동 저장되는 WebSocket 전용 서버입니다.

## 로컬 실행
```bash
cd server
npm install
npm start
```
실행 후 게임 내 **멀티플레이 → 24시간 서버 접속**에 `ws://localhost:8080` 입력!

## 클라우드 24시간 배포 (Fly.io 예시)
```bash
cd server
fly launch --copy-config --no-deploy
fly volumes create voxel_world_data --size 1 --region nrt
fly deploy
```
배포 후 발급된 주소(`wss://<앱이름>.fly.dev`)를 게임의 **24시간 서버 접속** 입력란에 넣으면 누구나 24시간 함께 접속할 수 있습니다.
