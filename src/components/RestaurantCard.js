import React, { useState, useEffect, useRef } from 'react';
import './RestaurantCard.css';
import { getRestaurantImage, getRestaurantImageSync } from '../utils/imageUtils';

function RestaurantCard({ restaurant }) {
  const { name, address, phone } = restaurant;
  const [imageError, setImageError] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const mapWindowRef = useRef(null); // 지도 창 참조 저장

  // 식당별 고유 이미지 가져오기
  useEffect(() => {
    if (imageError) {
      setImageUrl(`https://via.placeholder.com/200x150/E8E8E8/999999?text=${encodeURIComponent(name)}`);
      return;
    }

    // 비동기로 네이버 지도 이미지 가져오기 시도
    getRestaurantImage(restaurant)
      .then(url => {
        if (url) {
          setImageUrl(url);
        } else {
          // 네이버 지도에서 가져오지 못한 경우 기본 이미지 사용
          setImageUrl(getRestaurantImageSync(restaurant));
        }
      })
      .catch(() => {
        // 에러 발생 시 기본 이미지 사용
        setImageUrl(getRestaurantImageSync(restaurant));
      });
  }, [restaurant, imageError, name]);

  const handleImageError = () => {
    setImageError(true);
  };

  // 지도 열기/닫기 핸들러
  const handleCardClick = () => {
    // 이미 열려있는 지도 창이 있으면 닫기
    if (mapWindowRef.current && !mapWindowRef.current.closed) {
      mapWindowRef.current.close();
      mapWindowRef.current = null;
      return;
    }

    // 주소가 없으면 지도 열지 않음
    if (!address || address.trim() === '') {
      alert('주소 정보가 없어 지도를 열 수 없습니다.');
      return;
    }

    // 카카오 지도 URL 생성 (주소만 사용)
    // 식당명과 주소를 함께 검색하면 찾을 수 없다는 메시지가 뜨는 문제 해결을 위해 주소만 사용
    const searchQuery = address.trim();

    // 카카오 지도 검색 URL 생성 (주소만 사용)
    const mapUrl = `https://map.kakao.com/link/search/${encodeURIComponent(searchQuery)}`;

    // 고유한 창 이름 생성 (식당명과 타임스탬프 기반)
    const windowName = `restaurantMap_${name || 'restaurant'}_${Date.now()}`;

    // 새 창으로 지도 열기
    const mapWindow = window.open(
      mapUrl,
      windowName,
      'width=1000,height=700,scrollbars=yes,resizable=yes,location=yes'
    );
    
    // 팝업 차단 확인
    if (!mapWindow || mapWindow.closed || typeof mapWindow.closed === 'undefined') {
      alert('팝업이 차단되었습니다. 브라우저 설정에서 팝업을 허용해주세요.');
      return;
    }
    
    // 창 참조 저장
    mapWindowRef.current = mapWindow;
    
    // 창이 닫혔는지 확인 (사용자가 직접 닫은 경우)
    const checkClosed = setInterval(() => {
      if (mapWindowRef.current && mapWindowRef.current.closed) {
        mapWindowRef.current = null;
        clearInterval(checkClosed);
      }
    }, 500);
  };

  return (
    <div className="restaurant-card" onClick={handleCardClick}>
      <div className="restaurant-image">
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={name}
            onError={handleImageError}
            loading="lazy"
          />
        ) : (
          <div className="image-placeholder">이미지 로딩 중...</div>
        )}
      </div>
      <div className="restaurant-content">
        <div className="restaurant-name">{name}</div>
        {address && (
          <div className="restaurant-address">{address}</div>
        )}
        {phone && (
          <div className="restaurant-phone">{phone}</div>
        )}
      </div>
    </div>
  );
}

export default RestaurantCard;

