// 식당별 고유 이미지 관리 유틸리티
import { getNaverMapImage } from '../api/naverMapApi';
import { getKakaoMapImage } from '../api/kakaoMapApi';

// 다양한 음식 이미지 풀 (Unsplash 이미지)
const foodImagePool = [
  // 한식
  'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop&q=80',
  
  // 중식
  'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1563379091339-03246963d96a?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=300&fit=crop&q=80',
  
  // 일식
  'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1579952363873-27f3b1dcd5b5?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1579952363873-27f3b1dcd5b5?w=400&h=300&fit=crop&q=80',
  
  // 양식
  'https://images.unsplash.com/photo-1558030006-450675393462?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1551782450-17144efb9c50?w=400&h=300&fit=crop&q=80',
  
  // 치킨/닭고기
  'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=400&h=300&fit=crop&q=80',
  
  // 피자
  'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop&q=80',
  
  // 햄버거
  'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop&q=80',
  
  // 카페
  'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=400&h=300&fit=crop&q=80',
  
  // 디저트
  'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&h=300&fit=crop&q=80',
  
  // 베이커리
  'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=300&fit=crop&q=80',
  
  // 면류
  'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=300&fit=crop&q=80',
  
  // 해산물
  'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400&h=300&fit=crop&q=80',
  
  // 일반 음식점
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=400&h=300&fit=crop&q=80',
];

// 사용된 이미지 추적을 위한 Set
const usedImages = new Set();

// 해시 함수 (문자열을 숫자로 변환)
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

// 식당별 고유 이미지 가져오기
export async function getRestaurantImage(restaurant) {
  const { name, address, category } = restaurant;
  
  // 1순위: 카카오 지도에서 이미지를 가져오려고 시도
  try {
    const kakaoImage = await getKakaoMapImage(restaurant);
    if (kakaoImage) {
      return kakaoImage;
    }
  } catch (error) {
    console.log('카카오 지도 이미지 가져오기 실패:', error);
  }
  
  // 2순위: 네이버 지도에서 이미지를 가져오려고 시도
  try {
    const naverImage = await getNaverMapImage(restaurant);
    if (naverImage) {
      return naverImage;
    }
  } catch (error) {
    console.log('네이버 지도 이미지 가져오기 실패:', error);
  }
  
  // 3순위: 기본 이미지 사용
  return getDefaultRestaurantImage(restaurant);
}

// 기본 이미지 가져오기 (기존 로직)
function getDefaultRestaurantImage(restaurant) {
  const { name, address, category } = restaurant;
  
  // 카카오 지도에서 찾은 장소 ID가 있다면 사용 (더 정확한 매칭)
  // 카카오 장소 ID를 저장하는 캐시가 있다면 사용
  const kakaoPlaceId = restaurant.kakaoPlaceId;
  
  // 식당명과 주소를 조합하여 고유 키 생성
  // 카카오 장소 ID가 있으면 우선 사용 (더 정확함)
  // 카카오 지도에서 찾은 장소는 항상 같은 이미지를 사용하도록 보장
  const uniqueKey = kakaoPlaceId 
    ? `kakao_${kakaoPlaceId}_${category || ''}` 
    : `${name || ''}_${address || ''}_${category || ''}`;
  const hash = hashString(uniqueKey);
  
  // 카테고리별 이미지 풀 필터링
  // 카카오 지도에서 찾은 장소의 카테고리 정보를 우선 사용
  let filteredPool = foodImagePool;
  
  if (category) {
    const categoryLower = category.toLowerCase();
    
    // 카테고리별 이미지 인덱스 범위
    const categoryRanges = {
      '한식': [0, 4],
      '중식': [5, 7],
      '일식': [8, 10],
      '양식': [11, 12],
      '치킨': [13, 14],
      '닭고기': [13, 14],
      '피자': [15, 16],
      '햄버거': [17, 18],
      '카페': [19, 20],
      '디저트': [21, 22],
      '베이커리': [23, 24],
      '면류': [25, 26],
      '라면': [25, 26],
      '국수': [25, 26],
      '해산물': [27, 28],
      '회': [8, 10],
      '초밥': [8, 10],
    };
    
    // 카테고리 매칭
    for (const [key, range] of Object.entries(categoryRanges)) {
      if (categoryLower.includes(key)) {
        filteredPool = foodImagePool.slice(range[0], range[1] + 1);
        break;
      }
    }
  }
  
  // 카카오 장소 ID가 있는 경우, 해당 장소에 고유한 이미지 할당
  // 카테고리와 일치하는 이미지 풀에서 선택하여 더 정확한 매칭
  
  // 해시를 기반으로 이미지 선택
  // 카카오 장소 ID가 있으면 더 정확한 매칭을 위해 사용
  let selectedIndex = hash % filteredPool.length;
  let selectedImage = filteredPool[selectedIndex];
  
  // 카카오 장소 ID가 있는 경우, 해당 장소에 고유한 이미지 할당
  // 동일한 장소는 항상 같은 이미지를 사용하도록 보장
  if (kakaoPlaceId) {
    // 카카오 장소 ID를 기반으로 고유한 이미지 선택
    // 이미지 풀에서 순환하여 선택하되, 동일한 장소는 항상 같은 이미지
    const placeHash = hashString(`kakao_place_${kakaoPlaceId}`);
    selectedIndex = placeHash % filteredPool.length;
    selectedImage = filteredPool[selectedIndex];
    
    // 카카오 장소별 이미지 캐시 (장소 ID를 키로 사용)
    const placeImageCacheKey = `kakao_place_${kakaoPlaceId}`;
    if (!usedImages.has(placeImageCacheKey)) {
      usedImages.add(placeImageCacheKey);
      // 동일한 이미지가 다른 장소에 할당되지 않도록 관리
      usedImages.add(selectedImage);
    } else {
      // 이미 할당된 이미지가 있으면 그대로 사용
      // (동일한 장소는 항상 같은 이미지)
    }
  } else {
    // 카카오 장소 ID가 없는 경우 기존 로직 사용
    // 동일한 이미지가 이미 사용되었는지 확인하고, 사용되었다면 다른 이미지 선택
    let attempts = 0;
    while (usedImages.has(selectedImage) && attempts < filteredPool.length) {
      selectedIndex = (selectedIndex + 1) % filteredPool.length;
      selectedImage = filteredPool[selectedIndex];
      attempts++;
    }
    
    // 이미지가 사용되었음을 표시
    usedImages.add(selectedImage);
  }
  
  return selectedImage;
}

// 동기식 버전 (기존 호환성 유지)
export function getRestaurantImageSync(restaurant) {
  return getDefaultRestaurantImage(restaurant);
}

// 사용된 이미지 초기화 (필요시)
export function resetUsedImages() {
  usedImages.clear();
}
