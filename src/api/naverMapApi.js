// 네이버 지도 API를 사용하여 식당 이미지 가져오기

// 네이버 지도 검색 API를 사용하여 장소 검색
// 참고: 실제 사용 시 네이버 클라우드 플랫폼에서 발급받은 API 키가 필요합니다
// 환경 변수로 관리하는 것을 권장합니다

// 네이버 지도 검색 API 엔드포인트
const NAVER_SEARCH_API_URL = 'https://openapi.naver.com/v1/search/local.json';

// 네이버 지도 이미지 캐시 (식당명+주소를 키로 사용)
const imageCache = new Map();

// 네이버 지도에서 장소 검색 및 이미지 가져오기
export async function getNaverMapImage(restaurant) {
  const { name, address } = restaurant;
  
  if (!name || !address) {
    return null;
  }

  // 캐시 확인
  const cacheKey = `${name}_${address}`;
  if (imageCache.has(cacheKey)) {
    return imageCache.get(cacheKey);
  }

  try {
    // 네이버 지도 검색 API를 사용하여 장소 검색
    // 실제 사용 시 API 키가 필요합니다
    // 여기서는 네이버 지도 웹 페이지의 이미지 URL 패턴을 사용합니다
    
    // 네이버 지도에서 식당명과 주소로 검색
    const searchQuery = `${name} ${address}`;
    
    // 네이버 지도 이미지 URL 패턴
    // 실제 네이버 지도에서는 장소 ID를 통해 이미지를 가져올 수 있습니다
    // 하지만 직접 API 호출이 어려우므로, 네이버 지도 웹 페이지의 이미지 URL을 사용합니다
    
    // 대안: 네이버 지도 검색 결과 페이지에서 이미지를 가져오는 방법
    // 네이버 지도는 CORS 정책으로 인해 직접 접근이 어려우므로,
    // 프록시 서버를 통해야 합니다
    
    // 임시로 네이버 지도 이미지 URL 패턴을 사용
    // 실제로는 네이버 지도 API를 통해 장소 ID를 가져온 후 이미지 URL을 구성해야 합니다
    
    // 네이버 지도 장소 이미지 URL (예시)
    // 실제 URL은 네이버 지도 API를 통해 얻어야 합니다
    const naverImageUrl = await fetchNaverPlaceImage(searchQuery);
    
    if (naverImageUrl) {
      imageCache.set(cacheKey, naverImageUrl);
      return naverImageUrl;
    }
    
    return null;
  } catch (error) {
    console.error('네이버 지도 이미지 가져오기 실패:', error);
    return null;
  }
}

// 네이버 지도에서 장소 이미지 가져오기 (프록시를 통한 접근)
async function fetchNaverPlaceImage(query) {
  try {
    // 백엔드 프록시 서버를 통해 네이버 지도 API 호출
    // 프록시 서버는 http://localhost:5000에서 실행되어야 합니다
    const proxyUrl = 'http://localhost:5000/api/naver/search';
    
    const response = await fetch(proxyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query }),
    });
    
    if (!response.ok) {
      // 프록시 서버가 없거나 오류가 발생한 경우
      if (response.status === 500) {
        console.log('네이버 API 키가 설정되지 않았거나 프록시 서버 오류가 발생했습니다.');
      }
      return null;
    }
    
    const data = await response.json();
    
    // 네이버 지도 검색 결과에서 이미지 URL 추출
    if (data.items && data.items.length > 0) {
      // 검색 결과 중 첫 번째 항목 사용
      const place = data.items[0];
      
      // 네이버 지도 검색 API는 이미지를 직접 제공하지 않지만,
      // 장소 정보를 통해 네이버 지도 웹 페이지의 이미지 URL을 구성할 수 있습니다
      // 네이버 지도는 장소 ID나 링크를 통해 이미지를 제공합니다
      
      // 네이버 지도 장소 링크에서 이미지 URL 추출 시도
      // 실제로는 네이버 지도 장소 상세 페이지의 이미지를 가져와야 합니다
      // 여기서는 검색된 장소의 정보를 기반으로 이미지 URL을 구성합니다
      
      // 네이버 지도 장소 이미지 URL 패턴
      // 실제 이미지는 네이버 지도 웹 페이지에서 제공되므로,
      // 장소 ID나 링크를 통해 접근해야 합니다
      
      // 검색 결과에서 장소 정보 확인
      if (place.link) {
        // 네이버 지도 장소 링크가 있는 경우
        // 실제로는 이 링크를 통해 장소 상세 정보를 가져와야 합니다
        // 하지만 CORS 문제로 직접 접근이 어려우므로,
        // 백엔드에서 장소 상세 정보를 가져와야 합니다
        
        // 임시로 검색된 장소의 정보를 사용하여 이미지 URL 구성
        // 실제 구현 시에는 장소 상세 API를 사용해야 합니다
        return null; // 일단 null 반환 (기본 이미지 사용)
      }
    }
    
    return null;
  } catch (error) {
    // 네트워크 오류 또는 프록시 서버가 실행되지 않은 경우
    console.log('네이버 지도 API 호출 실패 (프록시 서버가 실행 중인지 확인하세요):', error.message);
    return null;
  }
}

// 네이버 지도 API를 사용한 장소 검색 (실제 구현)
export async function searchNaverPlace(name, address) {
  // 네이버 지도 검색 API를 사용하려면:
  // 1. 네이버 클라우드 플랫폼에서 API 키 발급
  // 2. Client ID와 Client Secret 필요
  // 3. CORS 문제로 인해 백엔드 프록시 필요
  
  const searchQuery = `${name} ${address}`;
  
  // 실제 API 호출 예시 (백엔드 프록시를 통해)
  // const response = await fetch('/api/naver/search', {
  //   method: 'POST',
  //   headers: {
  //     'Content-Type': 'application/json',
  //   },
  //   body: JSON.stringify({ query: searchQuery }),
  // });
  
  // const data = await response.json();
  // return data.items?.[0]?.thumUrl || null;
  
  return null;
}

// 이미지 캐시 초기화
export function clearImageCache() {
  imageCache.clear();
}
