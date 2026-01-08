# GitHub 업로드 가이드

이 프로젝트를 GitHub 저장소 `https://github.com/inzidang/my_food.git`에 업로드하는 방법입니다.

## 📋 사전 준비

1. **Git 설치 확인**
   ```bash
   git --version
   ```
   Git이 설치되어 있지 않다면 [Git 공식 사이트](https://git-scm.com/downloads)에서 다운로드하세요.

2. **GitHub 계정 로그인 확인**
   - GitHub에 로그인되어 있는지 확인하세요.

## 🚀 업로드 단계

### 1단계: Git 저장소 초기화

프로젝트 폴더(`020_food`)에서 다음 명령어를 실행하세요:

```bash
cd d:\cursorstudy\020_food
git init
```

### 2단계: .gitignore 확인

`.gitignore` 파일이 이미 생성되어 있습니다. 다음 항목들이 제외됩니다:
- `node_modules/` - npm 패키지
- `.env` - 환경 변수 (API 키 포함)
- `build/` - 빌드 결과물
- `server.js` - 백엔드 서버 파일 (API 키 포함)

### 3단계: 파일 추가 및 첫 커밋

```bash
# 모든 파일 추가
git add .

# 첫 커밋 생성
git commit -m "Initial commit: 음식명가 - 광주광역시 서구 음식점 리스트"
```

### 4단계: 원격 저장소 연결

```bash
git remote add origin https://github.com/inzidang/my_food.git
```

### 5단계: GitHub에 푸시

```bash
# 메인 브랜치로 푸시
git branch -M main
git push -u origin main
```

## ⚠️ 중요 사항

### API 키 보안

**절대 GitHub에 API 키를 업로드하지 마세요!**

다음 파일들은 `.gitignore`에 포함되어 있어 업로드되지 않습니다:
- `.env` - 카카오/네이버 API 키
- `server.js` - 백엔드 서버 (API 키 포함)

### README.md 작성 권장

GitHub에 업로드하기 전에 `README.md` 파일을 확인하고 필요시 수정하세요:
- 프로젝트 설명
- 설치 방법
- 실행 방법
- API 키 설정 방법

## 🔄 이후 업데이트 방법

코드를 수정한 후 GitHub에 업데이트하려면:

```bash
# 변경사항 확인
git status

# 변경된 파일 추가
git add .

# 커밋 생성
git commit -m "변경사항 설명"

# GitHub에 푸시
git push
```

## 📝 문제 해결

### 인증 오류가 발생하는 경우

GitHub에 푸시할 때 인증이 필요할 수 있습니다:

1. **Personal Access Token 사용** (권장)
   - GitHub Settings > Developer settings > Personal access tokens
   - 토큰 생성 후 비밀번호 대신 사용

2. **GitHub CLI 사용**
   ```bash
   gh auth login
   ```

### 이미 원격 저장소가 있는 경우

```bash
# 기존 원격 저장소 확인
git remote -v

# 원격 저장소 제거 후 다시 추가
git remote remove origin
git remote add origin https://github.com/inzidang/my_food.git
```

## ✅ 완료 확인

업로드가 완료되면 다음 URL에서 확인할 수 있습니다:
https://github.com/inzidang/my_food
