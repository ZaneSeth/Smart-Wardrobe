import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

/**
 * 衣橱搜索功能的数据管理Hook
 * 支持多维度搜索：名称、颜色、季节、品牌、尺码、场景等
 */
export function useWardrobeSearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  // 使用react-query获取搜索结果
  const {
    data: searchData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["clothing-search", searchQuery],
    queryFn: async () => {
      if (!searchQuery.trim()) {
        return { items: [], total: 0 };
      }

      console.log("🔍 Searching for:", searchQuery);

      const response = await fetch(
        `/api/clothing?search=${encodeURIComponent(searchQuery)}`,
      );

      if (!response.ok) {
        throw new Error(`搜索失败: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log("✅ Search results:", data);
      return data;
    },
    enabled: searchQuery.trim().length >= 2, // 🔥 至少2个字符才搜索，避免单字符搜索
    staleTime: 30 * 1000, // 🔥 从5分钟减少到30秒，让结果更及时
    refetchOnWindowFocus: false,
  });

  // 搜索结果
  const searchResults = useMemo(() => {
    return searchData?.items || [];
  }, [searchData]);

  // 搜索结果数量
  const searchResultCount = useMemo(() => {
    return searchData?.total || 0;
  }, [searchData]);

  // 更新搜索状态
  useEffect(() => {
    setIsSearching(isLoading);
  }, [isLoading]);

  // 处理搜索查询更改
  const handleSearchChange = (query) => {
    console.log("🔍 Search query changed:", query);
    setSearchQuery(query);
  };

  // 清空搜索
  const clearSearch = () => {
    setSearchQuery("");
  };

  // 搜索建议（常用搜索词）
  const searchSuggestions = useMemo(() => {
    return [
      { type: "color", label: "黑色", query: "黑色" },
      { type: "color", label: "白色", query: "白色" },
      { type: "category", label: "T恤", query: "T恤" },
      { type: "category", label: "连衣裙", query: "连衣裙" },
      { type: "season", label: "春夏季", query: "春夏季" },
      { type: "scene", label: "工作", query: "工作" },
      { type: "scene", label: "日常", query: "日常" },
      { type: "brand", label: "Nike", query: "Nike" },
    ];
  }, []);

  // 热门搜索词（基于搜索历史）
  const hotSearches = useMemo(() => {
    return ["黑色 T恤", "工作 正式", "春夏季 连衣裙", "运动 户外", "白色 上衣"];
  }, []);

  return {
    // 搜索状态
    searchQuery,
    isSearching,
    searchResults,
    searchResultCount,
    error,

    // 搜索操作
    handleSearchChange,
    clearSearch,
    refetch,

    // 搜索建议
    searchSuggestions,
    hotSearches,

    // 是否有搜索结果
    hasResults: searchResults.length > 0,
    isEmptySearch: searchQuery.trim().length === 0,
    hasQuery: searchQuery.trim().length > 0,
  };
}

/**
 * 本地搜索过滤功能
 * 用于在已有数据中进行客户端搜索过滤
 */
export function useLocalSearch(items = []) {
  const [localSearchQuery, setLocalSearchQuery] = useState("");

  // 本地过滤搜索结果
  const filteredItems = useMemo(() => {
    if (!localSearchQuery.trim()) {
      return items;
    }

    const searchTerms = localSearchQuery.toLowerCase().trim().split(/\s+/);

    return items.filter((item) => {
      return searchTerms.every((term) => {
        return (
          item.name?.toLowerCase().includes(term) ||
          item.color?.toLowerCase().includes(term) ||
          item.brand?.toLowerCase().includes(term) ||
          item.season?.toLowerCase().includes(term) ||
          item.size_info?.toLowerCase().includes(term) ||
          item.storage_location?.toLowerCase().includes(term) ||
          item.category_name?.toLowerCase().includes(term) ||
          item.favorite_info?.type?.toLowerCase().includes(term) ||
          item.favorite_info?.group_name?.toLowerCase().includes(term) ||
          (item.tags &&
            item.tags.some((tag) => tag.toLowerCase().includes(term)))
        );
      });
    });
  }, [items, localSearchQuery]);

  return {
    localSearchQuery,
    setLocalSearchQuery,
    filteredItems,
    resultCount: filteredItems.length,
    isFiltering: localSearchQuery.trim().length > 0,
  };
}

/**
 * 搜索历史管理
 */
export function useSearchHistory() {
  const [searchHistory, setSearchHistory] = useState([]);

  // 添加搜索历史
  const addToHistory = (query) => {
    if (!query || !query.trim()) return;

    const newHistory = [
      query.trim(),
      ...searchHistory.filter((item) => item !== query.trim()),
    ].slice(0, 10); // 只保留最近10个搜索

    setSearchHistory(newHistory);
  };

  // 清除搜索历史
  const clearHistory = () => {
    setSearchHistory([]);
  };

  // 删除特定历史记录
  const removeFromHistory = (query) => {
    setSearchHistory((prev) => prev.filter((item) => item !== query));
  };

  return {
    searchHistory,
    addToHistory,
    clearHistory,
    removeFromHistory,
  };
}
