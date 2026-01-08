// API 키 (두 가지 버전 준비)
const API_KEY_ENCODED = 'T3eYs8%2F1d15VzjK4kqIUpWixzEPaaiXRm9a9bQRrf%2FYGvRfZhzpI9reKLehq4qKnz42nBqJx0Qi1FhSJZn%2BhIQ%3D%3D';
const API_KEY_DECODED = 'T3eYs8/1d15VzjK4kqIUpWixzEPaaiXRm9a9bQRrf/YGvRfZhzpI9reKLehq4qKnz42nBqJx0Qi1FhSJZn+hIQ==';

// 가장 최신 엔드포인트 사용
const API_URL = 'https://api.odcloud.kr/api/3083730/v1/uddi:6b8d6f79-21df-434b-aca1-d1c4477b3835';

// 동적으로 필드 값 찾기 함수
function findFieldValue(obj, keywords) {
  const keys = Object.keys(obj);
  for (const keyword of keywords) {
    const foundKey = keys.find(key => 
      key.toLowerCase().includes(keyword.toLowerCase()) || 
      key.includes(keyword)
    );
    if (foundKey && obj[foundKey] && obj[foundKey].toString().trim() !== '') {
      return obj[foundKey];
    }
  }
  return null;
}

// 음식점 데이터 파싱 함수
export function parseRestaurantData(restaurant) {
  const name = restaurant.사업장명 || restaurant.업소명 || restaurant.상호명 || restaurant.업장명 || 
              restaurant.상호 || restaurant.업체명 || restaurant.업소상호 || restaurant.name || 
              '음식점';
  
  const address = restaurant.소재지전체주소 || restaurant.소재지주소 || restaurant.도로명주소 || 
                 restaurant.지번주소 || restaurant.소재지 || restaurant.주소 || 
                 restaurant.소재지전체 || restaurant.도로명전체주소 || restaurant.지번전체주소 ||
                 restaurant.소재지지번 || restaurant.소재지도로명 || restaurant.address ||
                 findFieldValue(restaurant, ['주소', '소재지', 'address', 'Address']) ||
                 (restaurant.소재지시도명 && restaurant.소재지시군구명 && restaurant.소재지읍면동명 ? 
                  `${restaurant.소재지시도명} ${restaurant.소재지시군구명} ${restaurant.소재지읍면동명} ${restaurant.소재지지번 || ''}`.trim() : '') ||
                 '';
  
  const phone = restaurant.소재지전화 || restaurant.전화번호 || restaurant.연락처 || restaurant.전화 || 
               restaurant.대표전화 || restaurant.사업장전화 || restaurant.업소전화 ||
               restaurant.연락처번호 || restaurant.전화번호1 || restaurant.전화번호2 ||
               findFieldValue(restaurant, ['전화', '연락', 'phone', 'Phone', 'tel', 'Tel']) ||
               restaurant.phone || restaurant.tel || restaurant.telephone ||
               '';
  
  const category = restaurant.업태명 || restaurant.업종명 || restaurant.업태 || 
                  restaurant.업종 || restaurant.업태구분명 || restaurant.업종구분명 ||
                  restaurant.카테고리 || restaurant.category || '';
  
  const status = restaurant.영업상태명 || restaurant.영업상태 || restaurant.상태 || 
                restaurant.영업상태구분명 || restaurant.status || '';
  
  const licenseDate = restaurant.인허가일자 || restaurant.인허가일 || restaurant.개업일 || 
                      restaurant.영업개시일자 || restaurant.개업일자 || '';

  return {
    name,
    address,
    phone,
    category,
    status,
    licenseDate,
    rawData: restaurant // 원본 데이터도 보관
  };
}

// API 호출 함수 (모든 데이터 가져오기)
export async function fetchAllRestaurants() {
  const allRestaurants = [];
  const perPage = 100; // 한 번에 많이 가져오기

  // 먼저 Encoding 버전 시도
  const tryFetch = async (useEncoded) => {
    // page와 hasMore 변수를 함수 내부에서 관리
    let currentPage = 1;
    let hasMoreData = true;
    const localRestaurants = []; // 로컬 배열 사용
    
    while (hasMoreData && currentPage <= 50) { // 최대 50페이지 (5000개)
      try {
        // 공공데이터포털 API는 serviceKey를 URL에 직접 포함시켜야 함
        // URLSearchParams는 이미 인코딩된 키를 다시 인코딩하므로 직접 URL 구성
        const serviceKey = useEncoded ? API_KEY_ENCODED : encodeURIComponent(API_KEY_DECODED);
        
        // URL 직접 구성 (URLSearchParams 사용 시 이중 인코딩 방지)
        const url = `${API_URL}?page=${currentPage}&perPage=${perPage}&serviceKey=${serviceKey}`;
        
        console.log(`API 호출 시도 (페이지 ${currentPage}, Encoding: ${useEncoded}):`, url.substring(0, 150) + '...');
        
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        });
        
        if (!response.ok) {
          // 에러 응답 본문 확인
          let errorMessage = `HTTP 오류: ${response.status}`;
          let errorData = null;
          
          try {
            const responseText = await response.text();
            if (responseText) {
              try {
                errorData = JSON.parse(responseText);
              } catch (e) {
                // JSON이 아닌 경우 텍스트로 처리
                errorMessage = `${errorMessage}: ${responseText.substring(0, 200)}`;
              }
            }
            
            if (errorData) {
              if (errorData.message) {
                errorMessage = errorData.message;
              } else if (errorData.msg) {
                errorMessage = errorData.msg;
              } else if (errorData.error) {
                errorMessage = errorData.error;
              } else if (errorData.status) {
                errorMessage = `${errorData.status}: ${errorData.message || errorData.msg || '알 수 없는 오류'}`;
              }
            }
          } catch (e) {
            console.error('에러 응답 파싱 실패:', e);
          }
          
          // 400 오류인 경우 특별 처리
          if (response.status === 400) {
            // API 키 문제이거나 페이지 범위 초과일 수 있음
            if (errorMessage.includes('인증키') || errorMessage.includes('등록되지')) {
              throw new Error(`API 키 오류: ${errorMessage}`);
            } else if (currentPage > 1) {
              // 첫 페이지가 아닌 경우 페이지 범위 초과일 수 있음
              console.warn(`페이지 ${currentPage}에서 400 오류 발생. 이전 페이지까지만 로드합니다.`);
              hasMoreData = false;
              return localRestaurants; // 지금까지 로드한 데이터 반환
            }
          }
          
          throw new Error(errorMessage);
        }
        
        const data = await response.json();
        
        // 에러 응답인지 확인
        if (data.code && data.code !== 'INFO-000') {
          throw new Error(data.message || data.msg || 'API 오류 발생');
        }
        
        // 데이터가 없는 경우도 확인
        if (!data.data && !data.response) {
          // 데이터가 없으면 마지막 페이지로 간주
          console.log(`페이지 ${currentPage}에 데이터가 없습니다.`);
          hasMoreData = false;
          return localRestaurants;
        }

        // 데이터 추출
        let restaurants = [];
        if (data.data && Array.isArray(data.data)) {
          restaurants = data.data;
        } else if (data.response && data.response.body && data.response.body.items) {
          const items = data.response.body.items.item;
          restaurants = Array.isArray(items) ? items : [items];
        }

        if (restaurants.length === 0) {
          hasMoreData = false;
        } else {
          const parsedRestaurants = restaurants.map(parseRestaurantData);
          localRestaurants.push(...parsedRestaurants);
          currentPage++;
          
          console.log(`페이지 ${currentPage - 1}에서 ${restaurants.length}개 음식점 로드됨 (총 ${localRestaurants.length}개)`);
          
          // 한 페이지에 요청한 개수보다 적게 오면 마지막 페이지
          if (restaurants.length < perPage) {
            hasMoreData = false;
          }
        }
      } catch (error) {
        if (useEncoded && currentPage === 1) {
          // 첫 페이지에서 실패하면 Decoding 버전 시도
          console.warn('Encoding 키로 실패, Decoding 키 시도:', error.message);
          return tryFetch(false);
        }
        // 첫 페이지가 아니거나 이미 Decoding 버전을 시도한 경우
        console.error(`페이지 ${currentPage} 로드 실패:`, error.message);
        throw error;
      }
    }
    
    return localRestaurants;
  };

  const restaurants = await tryFetch(true);
  allRestaurants.push(...restaurants);
  
  console.log(`총 ${allRestaurants.length}개의 음식점 데이터를 불러왔습니다.`);
  return allRestaurants;
}

