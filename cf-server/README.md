# Voxel Survival — Cloudflare Workers + Durable Objects 공식 24시간 서버

Cloudflare 무료 플랜(Workers + SQLite Durable Objects + WebSocket Hibernation)으로 슬립 없이 24시간 운영되는 공식 멀티플레이 서버입니다.

## 아키텍처
- **`VoxelWorldDO` (Durable Object + SQLite)**: 월드 블록 변경(`overworld` + `nether`), 상자, 표지판, 차단 목록, 계정(PBKDF2-SHA256 + 16바이트 솔트), 30일 세션 토큰, 계정별 인벤토리·위치를 SQLite에 실시간 영구 저장합니다.
- **WebSocket Hibernation + 동적 Alarm**: 접속자가 있을 때만 10초마다 낮/밤 시간을 동기화하고, 접속자가 0명일 때는 자동 동면(0 비용)합니다.

## 관리자 시크릿 설정 (Cloudflare Dashboard 또는 CLI)
공개 저장소에 관리자 아이디·비밀번호를 적지 말고 Cloudflare Worker의 암호화 시크릿(Secrets)으로만 설정하세요:
- `ADMIN_USERS`: 관리자로 자동 지정할 아이디 (쉼표 구분)
- `ADMIN_PASSWORD`: *(선택)* 최초 부팅 시 첫 번째 관리자 계정을 미리 생성해 타인의 선점 방지
- `ADMIN_SECRET`: *(선택)* 게임 내 `/admin <비밀키>`로 즉시 관리자 승격 가능
