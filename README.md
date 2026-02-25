# 🧘‍♀️ 요가원 체험단 관리 대시보드

체험단 블로거 관리, 캠페인 진행 현황, 리뷰 품질 관리를 한눈에 볼 수 있는 대시보드입니다.

---

## 🚀 배포 가이드 (처음이어도 20분이면 완료!)

### 1단계: GitHub 회원가입 & 저장소 만들기

1. **[github.com](https://github.com)** 에 접속해서 회원가입 (Sign up)
2. 로그인 후 우측 상단 **`+`** 버튼 → **`New repository`** 클릭
3. 설정:
   - Repository name: `yoga-dashboard`
   - **Public** 선택
   - ✅ Add a README file 체크 **해제** (이미 있으니까)
   - **Create repository** 클릭

### 2단계: 코드 파일 업로드

1. 생성된 저장소 페이지에서 **`uploading an existing file`** 링크 클릭
   - (또는 **Add file** → **Upload files**)
2. 이 프로젝트의 **모든 파일과 폴더**를 드래그 앤 드롭
   - `package.json`, `next.config.js`, `.gitignore`, `README.md`
   - `app/` 폴더 통째로
   - `lib/` 폴더 통째로 (store.js 포함)
3. **Commit changes** 클릭

> ⚠️ 폴더가 안 올라가면 → 각 폴더 안의 파일들을 하나씩 **Add file → Create new file**로 생성
> 예: `app/page.js` → 파일명에 `app/page.js` 입력하면 자동으로 폴더가 만들어짐

### 3단계: Vercel 연결 & 배포

1. **[vercel.com](https://vercel.com)** 에 접속
2. **Sign Up** → **Continue with GitHub** 선택 (GitHub 계정으로 로그인)
3. **Add New...** → **Project** 클릭
4. `yoga-dashboard` 저장소 옆의 **Import** 클릭
5. 설정은 건드리지 말고 바로 **Deploy** 클릭
6. 1~2분 후 배포 완료! 🎉
   - `yoga-dashboard-xxxxx.vercel.app` 같은 URL이 생성됨

### 4단계: Vercel KV (데이터 저장소) 연결

⚡ **이 단계가 제일 중요해요! 이걸 해야 데이터가 저장됩니다.**

1. Vercel 대시보드 → 내 프로젝트 (`yoga-dashboard`) 클릭
2. 상단 탭에서 **Storage** 클릭
3. **Create Database** → **KV (Redis)** 선택
4. 이름: `yoga-kv` (아무거나 OK)
5. **Create** 클릭
6. 생성되면 **Connect to Project** → `yoga-dashboard` 선택 → **Connect**
7. 프로젝트 상단 탭 **Deployments** → 가장 최근 배포 옆 **⋮** → **Redeploy** 클릭

### 5단계: 완료! 🎉

- 배포된 URL로 접속하면 대시보드가 보입니다
- 이 URL을 원장님에게 카톡으로 보내면 끝!
- 내가 블로거를 추가/수정하면 원장님도 새로고침하면 바로 확인 가능

---

## 💡 사용법

| 기능 | 설명 |
|------|------|
| 🏢 대행사 뷰 | 블로거 추가/수정/삭제 가능 (내가 쓰는 모드) |
| 👤 원장님 뷰 | 열람만 가능 (원장님께 안내) |
| 📊 대시보드 | 전체 현황 한눈에 |
| 👥 블로거 관리 | 이름, 연락처, 후기 URL 관리 |
| 📣 캠페인 | 월별 체험단 캠페인 관리 |
| 📋 가이드라인 | 블로거 전달용 가이드 |

---

## ❓ 문제가 생기면

- **화면이 안 뜨면**: Vercel KV 연결 확인 → Redeploy
- **데이터가 안 저장되면**: Storage 탭에서 KV가 Connected 상태인지 확인
- **URL 변경하고 싶으면**: Vercel → Settings → Domains에서 커스텀 도메인 설정 가능
