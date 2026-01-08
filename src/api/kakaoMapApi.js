// 카카오 지도 API를 사용하여 식당 이미지 가져오기

// 카카오 로컬 API를 사용하여 장소 검색 및 이미지 가져오기
// 참고: 실제 사용 시 카카오 개발자 콘솔에서 발급받은 REST API 키가 필요합니다

// 카카오 로컬 API 엔드포인트
const KAKAO_LOCAL_SEARCH_API = 'https://dapi.kakao.com/v2/local/search/keyword.json';
const KAKAO_LOCAL_DETAIL_API = 'https://dapi.kakao.com/v2/local/search/detail.json';

// 카카오 지도 이미지 캐시 (식당명+주소를 키로 사용)
const imageCache = new Map();

// 카카오 지도에서 장소 검색 및 이미지 가져오기
export async function getKakaoMapImage(restaurant) {
  const { name, address } = restaurant;
  
  if (!name || !address) {
    return null;
  }

  // 캐시 확인
  const cacheKey = `kakao_${name}_${address}`;
  if (imageCache.has(cacheKey)) {
    return imageCache.get(cacheKey);
  }

  try {
    // 카카오 로컬 API를 사용하여 장소 검색
    // 식당명과 주소를 정확히 검색
    const searchQuery = `${name} ${address}`;
    const result = await fetchKakaoPlaceImage(searchQuery, name, address);
    
    if (result && result.imageUrl) {
      imageCache.set(cacheKey, result.imageUrl);
      // 장소 ID도 저장하여 나중에 사용
      if (result.placeId) {
        restaurant.kakaoPlaceId = result.placeId;
      }
      return result.imageUrl;
    }
    
    // 이미지를 가져오지 못했지만 장소를 찾은 경우
    // 장소 ID를 저장하여 기본 이미지 선택 시 사용
    if (result && result.placeId) {
      restaurant.kakaoPlaceId = result.placeId;
    }
    
    return null;
  } catch (error) {
    console.error('카카오 지도 이미지 가져오기 실패:', error);
    return null;
  }
}

// 카카오 지도에서 장소 이미지 가져오기 (프록시를 통한 접근)
async function fetchKakaoPlaceImage(query, placeName, address) {
  try {
    // 백엔드 프록시 서버를 통해 카카오 지도 API 호출
    // 프록시 서버는 http://localhost:5000에서 실행되어야 합니다
    const proxyUrl = 'http://localhost:5000/api/kakao/search';
    
    const response = await fetch(proxyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, placeName }),
    });
    
    if (!response.ok) {
      // 프록시 서버가 없거나 오류가 발생한 경우
      if (response.status === 500) {
        console.log('카카오 API 키가 설정되지 않았거나 프록시 서버 오류가 발생했습니다.');
      }
      return null;
    }
    
    const data = await response.json();
    
    // 카카오 로컬 API 검색 결과에서 이미지 URL 추출
    if (data.documents && data.documents.length > 0) {
      // 식당명과 주소가 정확히 일치하는 장소 찾기
      let matchedPlace = null;
      let bestMatch = null;
      let bestScore = 0;
      
      for (const place of data.documents) {
        let score = 0;
        
        // 식당명이 정확히 일치하는지 확인 (대소문자 무시)
        const placeNameLower = (place.place_name || '').toLowerCase().trim();
        const searchNameLower = (placeName || '').toLowerCase().trim();
        const placeNameExactMatch = placeNameLower === searchNameLower;
        const placeNameIncludes = placeNameLower.includes(searchNameLower) || searchNameLower.includes(placeNameLower);
        
        // 주소가 정확히 일치하는지 확인
        const placeAddress = (place.address_name || place.road_address_name || '').trim();
        const searchAddress = (address || '').trim();
        
        // 주소 일치 확인 (포함 관계 확인)
        const addressExactMatch = placeAddress === searchAddress;
        const addressIncludes = placeAddress.includes(searchAddress) || searchAddress.includes(placeAddress);
        
        // 주소의 주요 부분(시/구/동) 일치 확인
        const addressParts = searchAddress.split(/\s+/);
        const placeAddressParts = placeAddress.split(/\s+/);
        let addressPartMatch = 0;
        addressParts.forEach(part => {
          if (placeAddressParts.some(p => p.includes(part) || part.includes(p))) {
            addressPartMatch++;
          }
        });
        const addressPartMatchRatio = addressParts.length > 0 ? addressPartMatch / addressParts.length : 0;
        
        // 정확도 점수 계산 (식당명과 주소 모두 일치하는 경우 높은 점수)
        if (placeNameExactMatch) score += 20; // 정확히 일치
        else if (placeNameIncludes) score += 10; // 포함 관계
        
        if (addressExactMatch) score += 20; // 주소 정확히 일치
        else if (addressIncludes) score += 10; // 주소 포함 관계
        else if (addressPartMatchRatio > 0.5) score += 5; // 주소 주요 부분 일치
        
        // 식당명과 주소가 모두 일치하는 경우 최고 점수
        if (placeNameExactMatch && addressExactMatch) {
          score += 30; // 추가 보너스
        } else if (placeNameIncludes && addressIncludes) {
          score += 15; // 부분 일치 보너스
        }
        
        if (score > bestScore) {
          bestScore = score;
          bestMatch = place;
        }
        
        // 식당명과 주소가 모두 정확히 일치하는 경우 (최우선)
        if (placeNameExactMatch && addressExactMatch) {
          matchedPlace = place;
          break;
        }
        
        // 식당명과 주소가 모두 포함 관계로 일치하는 경우
        if (!matchedPlace && placeNameIncludes && addressIncludes && score >= 25) {
          matchedPlace = place;
        }
      }
      
      // 식당명과 주소가 모두 일치하는 장소가 없으면 가장 유사한 장소 사용
      // 단, 최소 점수가 20 이상인 경우만 사용 (식당명 또는 주소 중 하나라도 일치해야 함)
      if (!matchedPlace && bestMatch && bestScore >= 20) {
        matchedPlace = bestMatch;
      }
      
      // 일치하는 장소를 찾지 못한 경우 null 반환 (기본 이미지 사용)
      if (!matchedPlace) {
        console.log('카카오 지도에서 식당명과 주소가 모두 일치하는 장소를 찾지 못했습니다:', {
          검색한_식당명: placeName,
          검색한_주소: address,
          최고_점수: bestScore
        });
        return null;
      }
      
      if (matchedPlace && matchedPlace.id) {
        // 카카오 로컬 API는 이미지를 직접 제공하지 않지만,
        // place_url을 통해 카카오 장소 상세 페이지에서 이미지를 가져올 수 있습니다
        
        // 장소 정보를 로그로 출력하여 확인
        console.log('카카오 지도에서 장소 찾음:', {
          검색한_식당명: placeName,
          검색한_주소: address,
          찾은_장소명: matchedPlace.place_name,
          찾은_주소: matchedPlace.address_name || matchedPlace.road_address_name,
          장소_ID: matchedPlace.id,
          장소_URL: matchedPlace.place_url,
          일치도: bestScore
        });
        
        // 카카오 장소 상세 페이지에서 이미지 가져오기 시도
        if (matchedPlace.place_url) {
          const imageUrl = await fetchKakaoPlaceImageFromUrl(matchedPlace.place_url, matchedPlace.id);
          if (imageUrl) {
            return {
              imageUrl: imageUrl,
              placeId: matchedPlace.id,
              placeName: matchedPlace.place_name,
              placeAddress: matchedPlace.address_name || matchedPlace.road_address_name
            };
          }
        }
        
        // 이미지를 가져오지 못한 경우, 장소 ID를 반환하여 기본 이미지 선택 시 사용
        return {
          imageUrl: null, // 이미지는 기본 이미지 풀에서 선택
          placeId: matchedPlace.id,
          placeName: matchedPlace.place_name,
          placeAddress: matchedPlace.address_name || matchedPlace.road_address_name
        };
      }
      
      // 장소를 찾지 못한 경우
      return null;
    }
    
    return null;
  } catch (error) {
    // 네트워크 오류 또는 프록시 서버가 실행되지 않은 경우
    console.log('카카오 지도 API 호출 실패 (프록시 서버가 실행 중인지 확인하세요):', error.message);
    return null;
  }
}

// 카카오 장소 상세 페이지에서 이미지 가져오기
async function fetchKakaoPlaceImageFromUrl(placeUrl, placeId) {
  try {
    const proxyUrl = 'http://localhost:5000/api/kakao/image';
    
    const response = await fetch(proxyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ placeId, placeUrl }),
    });
    
    if (!response.ok) {
      return null;
    }
    
    const data = await response.json();
    
    // 이미지 URL 반환
    if (data.imageUrl) {
      console.log('카카오 장소 이미지 찾음:', data.imageUrl);
      return data.imageUrl;
    }
    
    return null;
  } catch (error) {
    console.log('카카오 장소 이미지 가져오기 실패:', error.message);
    return null;
  }
}

// 카카오 장소 상세 정보 가져오기
async function fetchKakaoPlaceDetail(placeId) {
  try {
    const proxyUrl = 'http://localhost:5000/api/kakao/detail';
    
    const response = await fetch(proxyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ placeId }),
    });
    
    if (!response.ok) {
      return null;
    }
    
    const data = await response.json();
    
    // 카카오 장소 상세 정보에서 place_url 추출
    if (data.documents && data.documents.length > 0) {
      const place = data.documents[0];
      if (place.place_url) {
        return await fetchKakaoPlaceImageFromUrl(place.place_url, placeId);
      }
    }
    
    return null;
  } catch (error) {
    console.log('카카오 장소 상세 정보 가져오기 실패:', error.message);
    return null;
  }
}

// 이미지 캐시 초기화
export function clearKakaoImageCache() {
  imageCache.clear();
}
