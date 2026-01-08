import React, { useState, useEffect, useMemo } from 'react';
import './App.css';
import RestaurantCard from './components/RestaurantCard';
import { fetchAllRestaurants } from './api/restaurantApi';

function App() {
  const [allRestaurants, setAllRestaurants] = useState([]);
  const [categoryDisplayCounts, setCategoryDisplayCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearchMode, setIsSearchMode] = useState(false);

  // 카테고리별로 그룹화
  const restaurantsByCategory = useMemo(() => {
    const grouped = {};
    allRestaurants.forEach(restaurant => {
      const category = restaurant.category || '기타';
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(restaurant);
    });
    return grouped;
  }, [allRestaurants]);

  // 모든 음식점 데이터 로딩
  useEffect(() => {
    const loadRestaurants = async () => {
      try {
        setLoading(true);
        setError(null);
        const restaurants = await fetchAllRestaurants();
        setAllRestaurants(restaurants);
        setLastUpdate(new Date());
        
        // 각 카테고리별 초기 표시 개수 설정 (12개)
        const initialCounts = {};
        const grouped = {};
        restaurants.forEach(restaurant => {
          const category = restaurant.category || '기타';
          if (!grouped[category]) {
            grouped[category] = [];
            initialCounts[category] = 12;
          }
          grouped[category].push(restaurant);
        });
        setCategoryDisplayCounts(initialCounts);
      } catch (err) {
        console.error('음식점 데이터 로딩 오류:', err);
        setError(`데이터를 불러오는 중 오류가 발생했습니다: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    loadRestaurants();
  }, []);

  // 카테고리별 더 보기 버튼 클릭 핸들러
  const handleLoadMore = (category) => {
    setCategoryDisplayCounts(prev => ({
      ...prev,
      [category]: (prev[category] || 12) + 12
    }));
  };

  // 검색 함수
  const handleSearch = () => {
    const query = searchQuery.trim();
    
    if (query === '') {
      setIsSearchMode(false);
      setSearchResults([]);
      return;
    }

    // 식당명 또는 주소로 검색
    const filtered = allRestaurants.filter(restaurant => {
      const nameMatch = restaurant.name && 
        restaurant.name.toLowerCase().includes(query.toLowerCase());
      const addressMatch = restaurant.address && 
        restaurant.address.toLowerCase().includes(query.toLowerCase());
      return nameMatch || addressMatch;
    });

    setSearchResults(filtered);
    setIsSearchMode(true);
  };

  // 검색 입력창 엔터 키 처리
  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // 검색 취소
  const handleClearSearch = () => {
    setSearchQuery('');
    setIsSearchMode(false);
    setSearchResults([]);
  };

  return (
    <div className="App">
      <header className="main-header">
        <div className="header-content">
          <div className="logo">음식명가</div>
          <div className="search-bar">
            <input 
              type="text" 
              placeholder="식당명 또는 주소를 검색하세요" 
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleSearchKeyPress}
            />
            <button className="search-btn" onClick={handleSearch}>
              <svg 
                width="20" 
                height="20" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
                className="search-icon"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.35-4.35"></path>
              </svg>
            </button>
          </div>
          <div className="header-right">
            <a href="#login" className="login-link">로그인</a>
          </div>
        </div>
      </header>

      <div className="main-content">
        <div className="ranking-header">
          <div className="ranking-title-section">
            <h1 className="ranking-title">광주광역시 서구 음식점 랭킹</h1>
            <p className="ranking-description">
              광주광역시 서구에서 다양한 음식을 즐길 수 있는 맛집들을 카테고리별로 정리했어요.
            </p>
          </div>
        </div>
        <p className="location-notice">
          내 근처 맛집을 추천받고 싶다면 브라우저의 위치권한을 허용해주세요
        </p>

        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            <div>음식점 데이터를 불러오는 중...</div>
          </div>
        )}

        {error && (
          <div className="error">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            {isSearchMode ? (
              <div className="search-results-container">
                <div className="search-results-header">
                  <h2 className="search-results-title">
                    검색 결과: "{searchQuery}" ({searchResults.length}개)
                  </h2>
                  <button className="clear-search-btn" onClick={handleClearSearch}>
                    검색 취소
                  </button>
                </div>
                {searchResults.length > 0 ? (
                  <div className="restaurant-list">
                    {searchResults.map((restaurant, index) => (
                      <RestaurantCard key={index} restaurant={restaurant} />
                    ))}
                  </div>
                ) : (
                  <div className="no-search-results">
                    <p>검색 결과가 없습니다.</p>
                    <p>다른 검색어를 입력해보세요.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="categories-container">
                {Object.entries(restaurantsByCategory).map(([category, restaurants], categoryIndex) => {
                  const displayCount = categoryDisplayCounts[category] || 12;
                  const displayedRestaurants = restaurants.slice(0, displayCount);
                  const hasMore = displayCount < restaurants.length;

                  return (
                    <div key={category} className="category-section">
                      <h2 className="category-title">
                        {categoryIndex + 1}. {category}
                      </h2>
                      <div className="restaurant-scroll-container">
                        <div className="restaurant-list">
                          {displayedRestaurants.map((restaurant, index) => (
                            <RestaurantCard key={index} restaurant={restaurant} />
                          ))}
                        </div>
                        {hasMore && (
                          <button 
                            className="load-more-category-btn"
                            onClick={() => handleLoadMore(category)}
                          >
                            →
                          </button>
                        )}
                      </div>
                      {hasMore && (
                        <div className="category-load-more">
                          <button 
                            className="category-load-more-btn"
                            onClick={() => handleLoadMore(category)}
                          >
                            더 보기 ({restaurants.length - displayCount}개 남음)
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      <button className="scroll-to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        ↑
      </button>
    </div>
  );
}

export default App;

