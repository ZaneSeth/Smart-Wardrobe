import { useState, useEffect, useCallback } from "react";
import { Alert } from "react-native";
import { networkDiagnostics } from "../networkDiagnostics";
import { ErrorHandler } from "../errorHandler";

export function useWardrobeData(options = {}) {
  const {
    initialLightweight = true, // 🔥 默认使用轻量级模式，提升性能
    initialLimit = 8, // 🔥 减少默认每页项数到8项，防止响应过大
    enablePagination = true, // 🔥 是否启用分页
  } = options;

  const [categories, setCategories] = useState([]);
  const [clothingItems, setClothingItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false); // 🔥 加载更多状态

  // 🔥 修复：初始化时不设置为0，而是设置为null，直到数据加载完成
  const [globalStats, setGlobalStats] = useState({
    total_items: null, // null表示未加载
    total_favorites: null,
    total_outfits: null,
    total_categories: null,
    category_breakdown: [],
    last_updated: null,
    loaded: false, // 添加加载状态标记
  });

  // 🔥 分页状态
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: initialLimit,
    total: 0,
    total_pages: 0,
    has_next_page: false,
    has_prev_page: false,
  });

  // 🔥 查询选项状态
  const [queryOptions, setQueryOptions] = useState({
    lightweight: initialLightweight,
    limit: initialLimit,
    category: null,
    season: null,
    color: null,
    search: null,
  });

  useEffect(() => {
    // Log environment info on startup
    networkDiagnostics.logEnvironmentInfo();

    // 🔥 修复：先加载统计数据，再加载其他数据，确保数据一致性
    const initializeData = async () => {
      try {
        // 1. 首先获取统计数据
        await fetchGlobalStats();

        // 2. 然后并行加载其他数据
        await Promise.all([
          fetchCategories(),
          fetchClothingItems(true), // 🔥 初始加载，重置数据
        ]);
      } catch (error) {
        console.error("❌ Error in initial data load:", error);
      }
    };

    initializeData();
  }, []);

  // 🔥 新增：获取全局统计数据
  const fetchGlobalStats = async () => {
    try {
      console.log("📊 Fetching global stats...");
      console.log("🔍 Base URL:", process.env.EXPO_PUBLIC_BASE_URL);
      if (!process.env.EXPO_PUBLIC_BASE_URL) {
        console.error("❌ EXPO_PUBLIC_BASE_URL is not set!");
        throw new Error("EXPO_PUBLIC_BASE_URL environment variable is not configured");
      }
      const response = await fetch("/api/stats?include=categories");
      if (!response.ok) throw new Error("Failed to fetch stats");

      const data = await response.json();
      console.log("✅ Global stats received:", data);

      setGlobalStats({
        total_items: data.base_stats.total_items,
        total_favorites: data.base_stats.total_favorites,
        total_outfits: data.base_stats.total_outfits,
        total_categories: data.base_stats.total_categories,
        category_breakdown: data.category_breakdown || [],
        last_updated: data.timestamp,
        loaded: true, // 🔥 标记已加载
      });

      return data;
    } catch (error) {
      console.error("❌ Error fetching global stats:", error);
      // 🔥 加载失败时也要标记状态，避免永远显示加载中
      setGlobalStats((prev) => ({
        ...prev,
        loaded: true,
        total_items: 0, // 加载失败时设置为0，而不是null
        total_favorites: 0,
        total_outfits: 0,
        total_categories: 0,
      }));
      // 不中断应用流程，只是记录错误
    }
  };

  const fetchCategories = async () => {
    try {
      console.log("🔍 Fetching categories, Base URL:", process.env.EXPO_PUBLIC_BASE_URL);
      if (!process.env.EXPO_PUBLIC_BASE_URL) {
        console.error("❌ EXPO_PUBLIC_BASE_URL is not set!");
        throw new Error("EXPO_PUBLIC_BASE_URL environment variable is not configured");
      }
      const response = await fetch("/api/categories");
      if (!response.ok) throw new Error("Failed to fetch categories");
      const data = await response.json();
      setCategories(data.categories);
    } catch (error) {
      console.error("Error fetching categories:", error);

      // 使用错误处理器处理错误
      if (
        ErrorHandler.isWasmError(error) ||
        ErrorHandler.isNetworkError(error)
      ) {
        ErrorHandler.handleError(error, "获取分类数据");
      } else {
        // Run network diagnostics when we get a Failed to fetch error
        if (error.message === "Failed to fetch") {
          console.log("🔍 Running network diagnostics...");
          networkDiagnostics
            .testConnection()
            .then((results) => {
              console.log("🔍 Network diagnostics results:", results);
            })
            .catch((diagError) => {
              console.error("❌ Network diagnostics failed:", diagError);
            });
        }

        Alert.alert("错误", "获取分类失败");
      }
    } finally {
      setLoading(false);
    }
  };

  // 🔥 新的分页数据获取函数
  const fetchClothingItems = async (reset = false, customOptions = {}) => {
    console.log("🔍 Starting fetchClothingItems...", { reset, customOptions });

    // 🔥 合并查询选项
    const options = { ...queryOptions, ...customOptions };
    const targetPage = reset ? 1 : pagination.current_page + 1;

    console.log("🔍 Fetching with options:", {
      page: targetPage,
      limit: options.limit,
      lightweight: options.lightweight,
      category: options.category,
      season: options.season,
      color: options.color,
      search: options.search,
    });

    // 🔥 设置loading状态
    if (reset) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      // 🔥 构建查询参数
      const params = new URLSearchParams({
        page: targetPage.toString(),
        limit: options.limit.toString(),
        lightweight: options.lightweight.toString(),
      });

      // 添加过滤参数
      if (options.category) params.append("category", options.category);
      if (options.season) params.append("season", options.season);
      if (options.color) params.append("color", options.color);
      if (options.search && options.search.trim()) {
        params.append("search", options.search.trim());
      }

      // 🔧 检查环境变量
      const baseUrl = process.env.EXPO_PUBLIC_BASE_URL;
      if (!baseUrl) {
        console.error("❌ EXPO_PUBLIC_BASE_URL is not set!");
        throw new Error(
          "EXPO_PUBLIC_BASE_URL environment variable is not configured. " +
          "Please set it in apps/mobile/.env file. " +
          "For tunnel mode, use the tunnel URL. For LAN mode, use your local IP."
        );
      }
      
      // 🔥 构建完整 URL（移除末尾的斜杠以避免双斜杠）
      const baseUrlClean = baseUrl.replace(/\/$/, '');
      const fullUrl = `${baseUrlClean}/api/clothing?${params.toString()}`;
      console.log("🔍 Full URL:", fullUrl);
      console.log("🔍 Base URL from env:", baseUrl);

      // 🔧 优化超时设置 - 增加到15秒，给 ngrok 和网络更多时间
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        console.log("⏰ Request timeout after 15 seconds");
        controller.abort();
      }, 15000); // 15秒超时

      // 🔥 使用完整 URL 而不是相对路径
      const response = await fetch(fullUrl, {
        method: "GET",
        signal: controller.signal,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      });

      clearTimeout(timeoutId);

      console.log("🔍 Response received:", {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        url: response.url,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ Response not ok:", errorText);

        // 🔧 特殊处理504超时错误
        if (response.status === 504) {
          throw new Error("服务器查询超时，请尝试使用更具体的搜索条件");
        }

        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log("✅ Data received:", {
        itemCount: data.items?.length || 0,
        total: data.total,
        pagination: data.pagination,
        lightweight: data.lightweight,
        timestamp: data.timestamp,
      });

      // 🔥 更新数据状态 - 添加安全检查
      const items = Array.isArray(data.items) ? data.items : [];
      if (reset) {
        setClothingItems(items);
      } else {
        // 加载更多时，合并数据
        setClothingItems((prev) => {
          const prevItems = Array.isArray(prev) ? prev : [];
          return [...prevItems, ...items];
        });
      }

      // 🔥 更新分页状态 - 优先使用全局统计的总数，但避免覆盖null值
      const totalFromStats =
        globalStats.loaded && globalStats.total_items !== null
          ? globalStats.total_items
          : data.total || 0;

      setPagination(
        data.pagination
          ? {
              ...data.pagination,
              total: totalFromStats, // 🔥 使用全局统计数据确保一致性
            }
          : {
              current_page: targetPage,
              per_page: options.limit,
              total: totalFromStats,
              total_pages: Math.ceil(totalFromStats / options.limit),
              has_next_page: false,
              has_prev_page: false,
            },
      );

      // 🔥 更新查询选项（记住最后使用的选项）
      setQueryOptions(options);
    } catch (error) {
      console.error("❌ Error fetching clothing items:", error);
      console.error("❌ Error type:", error.name);
      console.error("❌ Error message:", error.message);

      // 使用错误处理器处理错误
      if (ErrorHandler.isWasmError(error)) {
        console.log("🔧 WASM error detected in fetchClothingItems");
        ErrorHandler.handleError(error, "获取衣物数据");
        return;
      }

      if (ErrorHandler.isNetworkError(error)) {
        console.log("🌐 Network error detected in fetchClothingItems");
        ErrorHandler.handleError(error, "获取衣物数据");
        return;
      }

      // Additional error diagnostics for other errors
      if (error.name === "AbortError" || error.message?.includes("canceled")) {
        console.error("❌ Request timed out or was canceled");
        Alert.alert(
          "请求超时",
          "查询时间过长，请尝试：\n• 使用更具体的搜索条件\n• 减少搜索关键词\n• 检查网络连接",
        );
      } else if (
        error.name === "TypeError" &&
        error.message === "Failed to fetch"
      ) {
        console.error("❌ Network error - running diagnostics...");

        // Run network diagnostics
        networkDiagnostics
          .testConnection()
          .then((results) => {
            console.log("🔍 Network diagnostics results:", results);
          })
          .catch((diagError) => {
            console.error("❌ Network diagnostics failed:", diagError);
          });

        Alert.alert("错误", "网络连接失败，请检查服务器状态和网络连接");
      } else {
        console.error("❌ Error stack:", error.stack);
        Alert.alert("错误", `获取衣物失败: ${error.message}`);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  };

  // 🔥 兼容旧的函数名
  const fetchAllClothingItems = useCallback(() => {
    return fetchClothingItems(true);
  }, [queryOptions]);

  // 🔥 加载更多数据
  const loadMore = useCallback(async () => {
    if (loadingMore || !pagination.has_next_page) {
      console.log("🔍 Skipping loadMore:", {
        loadingMore,
        hasNext: pagination.has_next_page,
      });
      return;
    }

    console.log("📄 Loading more items...");
    await fetchClothingItems(false);
  }, [loadingMore, pagination.has_next_page, queryOptions]);

  // 🔥 搜索功能
  const search = useCallback(
    async (searchQuery) => {
      console.log("🔍 Searching for:", searchQuery);
      await fetchClothingItems(true, { search: searchQuery });
    },
    [queryOptions],
  );

  // 🔥 过滤功能
  const filter = useCallback(
    async (filters) => {
      console.log("🔍 Filtering with:", filters);
      await fetchClothingItems(true, filters);
    },
    [queryOptions],
  );

  // 🔥 切换轻量级模式
  const toggleLightweight = useCallback(async () => {
    const newLightweight = !queryOptions.lightweight;
    console.log("🔍 Toggling lightweight mode to:", newLightweight);
    await fetchClothingItems(true, { lightweight: newLightweight });
  }, [queryOptions]);

  // 🔥 刷新数据 - 同时刷新统计数据
  const onRefresh = async () => {
    console.log("🔄 Refreshing data...");
    setRefreshing(true);
    try {
      await Promise.all([
        fetchGlobalStats(), // 🔥 刷新全局统计
        fetchCategories(),
        fetchClothingItems(true), // 重置并重新加载
      ]);
    } finally {
      setRefreshing(false);
    }
  };

  // 🔥 根据分类分组项目
  const groupedItems = categories.reduce((acc, category) => {
    acc[category.id] = clothingItems.filter(
      (item) => item.category_id === category.id,
    );
    return acc;
  }, {});

  // 🔥 统计信息 - 整合全局统计和当前页面统计，处理加载状态
  const stats = {
    // 全局统计 (来自 /api/stats，最准确) - 但在加载完成前不显示0
    totalItems: globalStats.loaded ? globalStats.total_items : null,
    totalFavorites: globalStats.loaded ? globalStats.total_favorites : null,
    totalOutfits: globalStats.loaded ? globalStats.total_outfits : null,
    totalCategories: globalStats.loaded ? globalStats.total_categories : null,
    categoryBreakdown: globalStats.category_breakdown,

    // 当前页面统计
    loadedItems: clothingItems.length,
    totalPages: pagination.total_pages,
    currentPage: pagination.current_page,
    hasMore: pagination.has_next_page,
    lightweight: queryOptions.lightweight,

    // 元数据
    lastUpdated: globalStats.last_updated,
    statsLoaded: globalStats.loaded, // 🔥 添加统计数据加载状态
  };

  return {
    // 原有数据
    categories,
    clothingItems,
    loading,
    refreshing,
    groupedItems,

    // 🔥 新增分页功能
    loadingMore,
    pagination,
    queryOptions,
    stats, // 🔥 增强的统计信息，包含全局准确数据

    // 🔥 新增：全局统计数据
    globalStats,
    fetchGlobalStats,

    // 原有函数（向后兼容）
    fetchAllClothingItems,
    onRefresh,

    // 🔥 新增函数
    fetchClothingItems,
    loadMore,
    search,
    filter,
    toggleLightweight,

    // 🔥 便捷函数
    hasMore: pagination.has_next_page,
    canLoadMore: !loadingMore && pagination.has_next_page,
  };
}
