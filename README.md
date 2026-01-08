# 음식명가 - 광주광역시 서구 음식점 정보

공공데이터포털 API를 활용한 음식점 정보 리스트 앱입니다. 카카오 지도 API를 통한 식당 위치 검색 및 이미지 표시 기능을 제공합니다.

## 주요 기능

- ✅ 모든 음식점 데이터를 한 번에 로딩
- ✅ 카테고리별로 음식점 그룹화
- ✅ 초기 12개(3열 4행) 음식점 표시
- ✅ "더 보기" 버튼으로 12개씩 추가 표시
- ✅ 식당명 또는 주소로 검색 기능
- ✅ 식당 카드 클릭 시 카카오 지도에서 위치 확인
- ✅ 카카오 지도 API를 통한 식당 이미지 표시
- ✅ 반응형 디자인 (모바일/태블릿/데스크톱 지원)

## 설치 및 실행

### 필요한 패키지 설치

```bash
npm install
```

### 개발 서버 실행

```bash
npm start
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인할 수 있습니다.

### 프로덕션 빌드

```bash
npm run build
```

## 프로젝트 구조

```
020_food/
├── public/
│   └── index.html          # HTML 템플릿
├── src/
│   ├── api/
│   │   └── restaurantApi.js    # API 호출 로직
│   ├── components/
│   │   ├── RestaurantCard.js   # 음식점 카드 컴포넌트
│   │   └── RestaurantCard.css # 카드 스타일
│   ├── App.js              # 메인 앱 컴포넌트
│   ├── App.css             # 앱 스타일
│   ├── index.js            # 진입점
│   └── index.css           # 전역 스타일
├── package.json
└── README.md
```

## 기술 스택

- React 18.2.0
- 공공데이터포털 API (광주광역시 서구 음식점 데이터)
- 카카오 지도 API (식당 위치 검색 및 이미지)
- 네이버 지도 API (선택사항)
- Express.js (백엔드 프록시 서버)
- CSS3 (Grid, Flexbox)

## API 키 설정

### 카카오 지도 API 설정 (권장)

카카오 지도에서 식당 위치 검색 및 이미지를 가져오려면:

1. 카카오 개발자 콘솔에서 API 키 발급
   - https://developers.kakao.com/ 접속
   - 앱 메뉴에서 애플리케이션 등록
   - REST API 키 발급

2. 환경 변수 설정
   - 프로젝트 루트에 `.env` 파일 생성
   - 다음 내용 추가:
     ```
     REACT_APP_KAKAO_REST_API_KEY=your_rest_api_key
     ```

3. 백엔드 프록시 서버 실행
   ```bash
   npm run server
   ```

자세한 설정 방법은 `KAKAO_QUICK_START.md` 파일을 참고하세요.

### 네이버 지도 API 설정 (선택사항)

네이버 지도에서 실제 식당 이미지를 가져오려면:

1. 네이버 클라우드 플랫폼에서 API 키 발급
   - https://www.ncloud.com/ 접속
   - AI·NAVER API > Application 등록
   - Client ID와 Client Secret 발급

2. 환경 변수 설정
   - `.env` 파일에 다음 내용 추가:
     ```
     REACT_APP_NAVER_CLIENT_ID=your_client_id
     REACT_APP_NAVER_CLIENT_SECRET=your_client_secret
     ```

**참고**: API 키가 없어도 기본 이미지가 표시됩니다.

## 실행 방법

### 1. 패키지 설치
```bash
npm install
```

### 2. 백엔드 프록시 서버 실행 (새 터미널)
```bash
npm run server
```

### 3. 프론트엔드 실행 (또 다른 새 터미널)
```bash
npm start
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인할 수 있습니다.

## 주요 기능 설명

1. **데이터 로딩**: 모든 음식점 데이터를 한 번에 API에서 가져옵니다.
2. **카테고리별 그룹화**: 음식점을 업종별로 분류하여 표시합니다.
3. **초기 표시**: 각 카테고리마다 처음에는 12개만 표시합니다 (3열 4행).
4. **더 보기**: 버튼을 클릭하면 12개씩 추가로 표시됩니다.
5. **검색 기능**: 식당명 또는 주소로 검색할 수 있습니다.
6. **지도 연동**: 식당 카드를 클릭하면 카카오 지도에서 해당 위치를 확인할 수 있습니다.
7. **반응형**: 화면 크기에 따라 그리드 열 수가 자동 조정됩니다.

## 프로젝트 구조

```
020_food/
├── public/
│   └── index.html          # HTML 템플릿
├── src/
│   ├── api/
│   │   ├── restaurantApi.js    # 공공데이터포털 API 호출
│   │   ├── kakaoMapApi.js      # 카카오 지도 API 호출
│   │   └── naverMapApi.js      # 네이버 지도 API 호출
│   ├── components/
│   │   ├── RestaurantCard.js   # 음식점 카드 컴포넌트
│   │   └── RestaurantCard.css # 카드 스타일
│   ├── utils/
│   │   └── imageUtils.js       # 이미지 유틸리티
│   ├── App.js              # 메인 앱 컴포넌트
│   ├── App.css             # 앱 스타일
│   ├── index.js            # 진입점
│   └── index.css           # 전역 스타일
├── server.js               # 백엔드 프록시 서버 (로컬 전용)
├── package.json
└── README.md
```

## 보안 주의사항

⚠️ **중요**: API 키는 절대 GitHub에 업로드하지 마세요!

- `.env` 파일은 `.gitignore`에 포함되어 있습니다.
- `server.js` 파일도 `.gitignore`에 포함되어 있습니다.
- GitHub에 업로드하기 전에 API 키가 포함된 파일이 없는지 확인하세요.

## 라이선스

이 프로젝트는 개인 프로젝트입니다.

