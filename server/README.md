# Voxel Survival v23.1 — 24시간 상시 전용 서버 (로그인 & 관리자 권한)

내 PC가 꺼져 있어도 월드가 항상 열려 있고, **계정 로그인 + 관리자 권한 + 계정별 인벤토리/위치 자동 저장**을 지원하는 WebSocket 전용 서버입니다.

## 관리자 계정 설정 (비공개 환경변수 / 시크릿)
관리자 아이디와 비밀번호는 코드나 `fly.toml`에 적지 말고 **반드시 호스팅 시크릿(환경변수)**으로만 설정하세요.
- `ADMIN_USERS`: 관리자로 자동 지정할 아이디 목록 (쉼표 구분, 미설정 시 자동 관리자 없음)
- `ADMIN_PASSWORD`: *(강력 권장)* 서버 최초 실행 시 첫 번째 관리자 계정을 자동 생성해 다른 사람이 선점하지 못하게 보호
- `ADMIN_SECRET`: *(선택)* 게임 내 채팅에서 `/admin <인증키>`로 즉시 관리자 승격 가능

### Fly.io 시크릿 설정 예시
```bash
cd server
fly launch --copy-config --no-deploy
fly volumes create voxel_world_data --size 1 --region nrt
fly secrets set ADMIN_USERS="<내_관리자_아이디>" ADMIN_PASSWORD="<강력한_비밀번호>" ADMIN_SECRET="<비상용_비밀키>"
fly deploy
```

## 로컬 테스트 실행
```bash
cd server
npm install
ADMIN_USERS="<내_관리자_아이디>" ADMIN_PASSWORD="<비밀번호>" npm start
```
1. 게임 메인 화면 상단의 **🔑 로그인 / 회원가입**에서 `24시간 서버 계정` 탭 선택
2. 서버 주소(`ws://localhost:8080` 또는 `wss://<앱이름>.fly.dev`)와 본인의 관리자 아이디·비밀번호로 로그인
3. **멀티플레이 → 🌐 24시간 전용 서버 접속**을 누르면 자동으로 **👑 관리자** 권한과 전용 관리자 패널이 활성화됩니다!

## 관리자 명령어 (서버 측 권한 검증)
- `/players` — 접속자 및 권한 목록 확인
- `/kick <닉네임> [사유]` — 플레이어 추방
- `/ban <닉네임> [사유]` / `/unban <닉네임>` — 계정 영구 차단 및 해제
- `/op <닉네임>` / `/deop <닉네임>` — 관리자 권한 부여/해제
- `/announce <메시지>` — 전체 공지 배너 발송
- `/save` — 월드·계정 데이터 즉시 디스크 저장
- `/time day|night`, `/pvp on|off`, `/gamemode c|s`, `/give`, `/tp`, `/fill`, `/summon`
