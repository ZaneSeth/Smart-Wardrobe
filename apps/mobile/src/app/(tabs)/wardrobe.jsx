import React, { useState, useRef, useEffect, useCallback } from "react";
import { View, Text } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useFocusEffect } from "@react-navigation/native";
import SideMenu from "@/components/SideMenu";
import ClothingItemDetailModal from "@/components/ClothingItemDetailModal";
import ClothingItemEditModal from "@/components/ClothingItemEditModal";
import { useWardrobeData } from "@/utils/wardrobe/useWardrobeData";
import { useItemDetail } from "@/utils/wardrobe/useItemDetail";
import { useOrganizeMode } from "@/utils/wardrobe/useOrganizeMode";
import { useWardrobeSearch } from "@/utils/wardrobe/useWardrobeSearch";
import { WardrobeHeader } from "@/components/Wardrobe/WardrobeHeader";
import { CategoryList } from "@/components/Wardrobe/CategoryList";
import { CategoryItemsView } from "@/components/Wardrobe/CategoryItemsView";
import { MainRowView } from "@/components/Wardrobe/MainRowView";
import { OrganizeActionsModal } from "@/components/Wardrobe/OrganizeActionsModal";
import { FavoriteCategoryModal } from "@/components/Wardrobe/FavoriteCategoryModal";
import { CategoryAdjustModal } from "@/components/Wardrobe/CategoryAdjustModal";

export default function WardrobeScreen() {
  const [viewMode, setViewMode] = useState("grid");
  const [mainViewMode, setMainViewMode] = useState("grid");
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  // 🚀 新增：分类数据缓存系统
  const categoryDataCache = useRef({});
  const CACHE_EXPIRY_TIME = 5 * 60 * 1000; // 5分钟缓存有效期
  const CACHE_MAX_AGE = 30 * 60 * 1000; // 30分钟强制刷新

  // 🔥 新增：分行视图的分类级分页状态管理
  const categoryRowDataCache = useRef({}); // 存储每个分类的数据
  const [categoryRowLoadingStates, setCategoryRowLoadingStates] = useState({}); // 加载状态

  // 🔥 新增：分类详情页面的专门数据状态
  const [categoryItems, setCategoryItems] = useState([]);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [categoryRefreshing, setCategoryRefreshing] = useState(false);
  const [categoryLoadingMore, setCategoryLoadingMore] = useState(false);
  const [categoryPagination, setCategoryPagination] = useState({
    current_page: 1,
    per_page: 20,
    total: 0,
    total_pages: 0,
    has_next_page: false,
  });

  // 🔥 修复1：编辑模态框状态 - 统一管理
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // 🔥 修复1：新增编辑请求状态 - 处理从详情模态框来的编辑请求
  const [editRequestItem, setEditRequestItem] = useState(null);

  // 🔥 新增：跟踪编辑前的分类ID（用于清除旧分类缓存）
  const [editingItemOriginalCategory, setEditingItemOriginalCategory] =
    useState(null);

  // 🔥 新增：标记编辑是否从详情框发起（用于决定是否返回详情框）
  const [editFromDetail, setEditFromDetail] = useState(false);

  // 🔥 使用新的分页数据hook，启用轻量级模式提升性能
  const {
    categories,
    clothingItems,
    loading,
    refreshing,
    groupedItems,
    fetchAllClothingItems,
    onRefresh,
    loadingMore,
    pagination,
    queryOptions,
    stats,
    loadMore,
    search,
    filter,
    toggleLightweight,
    hasMore,
    canLoadMore,
  } = useWardrobeData({
    initialLightweight: true,
    initialLimit: 300, // 🔥 增加初始加载数量到300，确保分行显示能看到更多衣物
    enablePagination: true,
  });

  // 🚀 缓存工具函数
  const isCacheValid = (categoryId) => {
    const cached = categoryDataCache.current[categoryId];
    if (!cached || !cached.timestamp) return false;
    const age = Date.now() - cached.timestamp;
    return age < CACHE_EXPIRY_TIME;
  };

  const shouldForceRefresh = (categoryId) => {
    const cached = categoryDataCache.current[categoryId];
    if (!cached || !cached.timestamp) return true;
    const age = Date.now() - cached.timestamp;
    return age > CACHE_MAX_AGE;
  };

  const clearCategoryCache = (categoryId = null) => {
    if (categoryId) {
      console.log("🗑️ Clearing cache for category:", categoryId);
      delete categoryDataCache.current[categoryId];
    } else {
      console.log("🗑️ Clearing all category caches");
      categoryDataCache.current = {};
    }
  };

  // 🔥 新增：获取分类的所有衣物数据（带缓存优化）
  const fetchCategoryItems = async (
    categoryId,
    reset = false,
    loadMoreItems = false,
    forceRefresh = false,
  ) => {
    console.log("🔍 Fetching category items:", {
      categoryId,
      reset,
      loadMoreItems,
      forceRefresh,
    });

    // 🚀 智能缓存检查
    if (reset && !forceRefresh && !loadMoreItems) {
      const cached = categoryDataCache.current[categoryId];

      if (cached && isCacheValid(categoryId)) {
        console.log("✅ Using cached data for category:", categoryId, {
          itemCount: cached.items.length,
          age: Math.round((Date.now() - cached.timestamp) / 1000) + "s",
        });
        setCategoryItems(cached.items);
        setCategoryPagination(cached.pagination);
        return;
      }

      if (cached && shouldForceRefresh(categoryId)) {
        console.log("⚠️ Cache expired, refreshing category:", categoryId);
      }
    }

    // 🚀 防止重复请求
    const cached = categoryDataCache.current[categoryId];
    if (cached?.loading) {
      console.log("⏳ Already loading category:", categoryId);
      return;
    }

    categoryDataCache.current[categoryId] = { ...cached, loading: true };

    const targetPage = reset ? 1 : categoryPagination.current_page + 1;

    if (loadMoreItems) {
      setCategoryLoadingMore(true);
    } else if (reset) {
      setCategoryLoading(true);
    } else {
      setCategoryRefreshing(true);
    }

    try {
      const params = new URLSearchParams({
        page: targetPage.toString(),
        limit: categoryPagination.per_page.toString(),
        category: categoryId.toString(),
        lightweight: "false",
      });

      const response = await fetch(`/api/clothing?${params.toString()}`);
      if (!response.ok) {
        throw new Error(`获取分类衣物失败: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("✅ Category items received:", {
        categoryId,
        itemCount: data.items?.length || 0,
        total: data.total,
        pagination: data.pagination,
      });

      const newItems = data.items || [];
      const newPagination = data.pagination || {
        current_page: targetPage,
        per_page: categoryPagination.per_page,
        total: data.total || 0,
        total_pages: Math.ceil((data.total || 0) / categoryPagination.per_page),
        has_next_page: false,
      };

      if (reset) {
        setCategoryItems(newItems);

        categoryDataCache.current[categoryId] = {
          items: newItems,
          pagination: newPagination,
          timestamp: Date.now(),
          loading: false,
        };
        console.log("💾 Cached category data:", categoryId, {
          itemCount: newItems.length,
        });
      } else if (loadMoreItems) {
        setCategoryItems((prev) => {
          const merged = [...prev, ...newItems];

          categoryDataCache.current[categoryId] = {
            items: merged,
            pagination: newPagination,
            timestamp: Date.now(),
            loading: false,
          };

          return merged;
        });
      }

      setCategoryPagination(newPagination);
    } catch (error) {
      console.error("❌ Error fetching category items:", error);
      categoryDataCache.current[categoryId] = {
        ...categoryDataCache.current[categoryId],
        loading: false,
      };
      console.error("获取分类衣物失败:", error.message);
    } finally {
      setCategoryLoading(false);
      setCategoryRefreshing(false);
      setCategoryLoadingMore(false);
    }
  };

  // 🔥 分类详情页刷新
  const onCategoryRefresh = async () => {
    if (selectedCategory) {
      clearCategoryCache(selectedCategory.id);
      await fetchCategoryItems(selectedCategory.id, true, false, true);
    }
  };

  // 🔥 分类详情页加载更多
  const loadMoreCategoryItems = async () => {
    if (
      selectedCategory &&
      categoryPagination.has_next_page &&
      !categoryLoadingMore
    ) {
      await fetchCategoryItems(selectedCategory.id, false, true);
    }
  };

  // 🔥 新增：分行视图的分类数据获取（带分页）
  const fetchCategoryRowData = useCallback(
    async (categoryId, reset = false) => {
      console.log("🔍 [ROW] Fetching category row data:", {
        categoryId,
        reset,
      });

      // 获取总数（从stats中）
      const totalItems =
        stats?.categoryBreakdown?.find((cat) => cat.category_id === categoryId)
          ?.item_count || 0;

      // 🔥 修复：如果总数为0，直接返回
      if (totalItems === 0) {
        console.log("⚠️ [ROW] No items in category:", categoryId);
        return null;
      }

      // 计算初始加载数量：≤100全部显示，>100首次加载100
      const initialLimit = Math.min(totalItems, 100);

      // 检查缓存
      const cached = categoryRowDataCache.current[categoryId];
      if (!reset && cached && cached.items && cached.items.length > 0) {
        console.log("✅ [ROW] Using cached data for category:", categoryId, {
          cachedItems: cached.items.length,
        });
        return cached;
      }

      // 防止重复加载
      if (cached?.loading) {
        console.log("⏳ [ROW] Already loading category:", categoryId);
        return null;
      }

      // 设置加载状态
      setCategoryRowLoadingStates((prev) => ({
        ...prev,
        [categoryId]: true,
      }));
      categoryRowDataCache.current[categoryId] = { ...cached, loading: true };

      try {
        const currentPage = reset
          ? 1
          : (cached?.pagination?.current_page || 0) + 1;
        const perPage = reset ? initialLimit : 50; // 首次min(total,100)，后续50

        const params = new URLSearchParams({
          page: currentPage.toString(),
          limit: perPage.toString(),
          category: categoryId.toString(),
          lightweight: "false",
        });

        const response = await fetch(`/api/clothing?${params.toString()}`);
        if (!response.ok) throw new Error("Failed to fetch category row data");

        const data = await response.json();
        const newItems = data.items || [];

        const loadedSoFar = (cached?.items?.length || 0) + newItems.length;

        const pagination = {
          current_page: currentPage,
          per_page: perPage,
          total: totalItems,
          total_pages: Math.ceil(totalItems / 50), // 按50计算总页数
          has_next_page: loadedSoFar < totalItems,
        };

        const items = reset
          ? newItems
          : [...(cached?.items || []), ...newItems];

        // 更新缓存
        categoryRowDataCache.current[categoryId] = {
          items,
          pagination,
          timestamp: Date.now(),
          loading: false,
        };

        console.log("✅ [ROW] Category data loaded:", {
          categoryId,
          loadedItems: items.length,
          totalItems,
          hasMore: pagination.has_next_page,
        });

        return categoryRowDataCache.current[categoryId];
      } catch (error) {
        console.error("❌ [ROW] Error fetching category row data:", error);
        return null;
      } finally {
        setCategoryRowLoadingStates((prev) => ({
          ...prev,
          [categoryId]: false,
        }));
        categoryRowDataCache.current[categoryId] = {
          ...categoryRowDataCache.current[categoryId],
          loading: false,
        };
      }
    },
    [stats],
  );

  // 🔥 新增：分行视图加载更多
  const loadMoreCategoryRow = useCallback(
    async (categoryId) => {
      console.log("📄 [ROW] Loading more for category:", categoryId);

      const cached = categoryRowDataCache.current[categoryId];
      if (!cached || !cached.pagination?.has_next_page || cached.loading) {
        console.log("🚫 [ROW] Cannot load more:", {
          hasCache: !!cached,
          hasMore: cached?.pagination?.has_next_page,
          loading: cached?.loading,
        });
        return;
      }

      await fetchCategoryRowData(categoryId, false);
    },
    [fetchCategoryRowData],
  );

  // 🔥 修复：初始化分行数据 - 使用更严格的条件避免循环
  useEffect(() => {
    // 只在切换到分行模式且有数据时初始化
    if (
      mainViewMode === "row" &&
      categories.length > 0 &&
      stats?.categoryBreakdown &&
      stats.categoryBreakdown.length > 0
    ) {
      console.log("🔄 [ROW] Initializing row data for all categories");

      // 只初始化未加载过的分类
      categories.forEach((category) => {
        const cached = categoryRowDataCache.current[category.id];
        // 如果没有缓存或缓存为空，才加载
        if (!cached || !cached.items || cached.items.length === 0) {
          fetchCategoryRowData(category.id, true);
        }
      });
    }
  }, [mainViewMode, categories.length, stats?.categoryBreakdown?.length]); // 🔥 只依赖关键值的变化

  const {
    selectedItem,
    itemDetailVisible,
    handleItemPress: onItemPress,
    handleCloseItemDetail,
  } = useItemDetail();

  const {
    isOrganizeMode,
    organizeSelectedItems,
    organizeModalVisible,
    favoriteModalVisible,
    organizeBusy,
    organizeCategory,
    organizeSeason,
    categoryAdjustModalVisible,
    adjustingItems,
    adjustBusy,
    setOrganizeModalVisible,
    setFavoriteModalVisible,
    setOrganizeCategory,
    setOrganizeSeason,
    setCategoryAdjustModalVisible,
    handleOrganizeModeToggle,
    handleOrganizeItemSelect,
    isOrganizeItemSelected,
    getOrganizeSelectedCount,
    handleShowOrganizeActions,
    handleBatchDelete,
    handleBatchFavorite,
    handleConfirmBatchFavorite,
    handleBatchCategoryAdjust,
    handleConfirmCategoryAdjust,
  } = useOrganizeMode();

  const {
    searchQuery,
    isSearching,
    searchResults,
    searchResultCount,
    error: searchError,
    handleSearchChange: originalHandleSearchChange,
    clearSearch,
    hasResults: hasSearchResults,
    hasQuery: hasSearchQuery,
  } = useWardrobeSearch();

  // 🔥 使用 useCallback 稳定搜索处理函数
  const handleSearchChange = useCallback(
    (query) => {
      console.log("🔍 [WARDROBE] Search query changed:", query);
      // 🔥 只调用一次，避免重复触发和状态冲突
      // useWardrobeSearch内部已经处理搜索逻辑，不需要再调用search()
      originalHandleSearchChange(query);
    },
    [originalHandleSearchChange],
  );

  // 🔥 修复1：处理编辑请求 - 确保详情模态框已关闭再打开编辑模态框
  useEffect(() => {
    if (editRequestItem && !itemDetailVisible) {
      console.log(
        "✅ [WARDROBE] Detail modal closed, opening edit modal for:",
        {
          id: editRequestItem.id,
          name: editRequestItem.name,
        },
      );

      // 详情已关闭，可以安全打开编辑模态框
      setEditingItem(editRequestItem);
      setEditModalVisible(true);
      setEditFromDetail(true); // 🔥 标记：从详情框发起的编辑

      // 清空请求
      setEditRequestItem(null);
    }
  }, [editRequestItem, itemDetailVisible]);

  useFocusEffect(
    React.useCallback(() => {
      fetchAllClothingItems();
    }, []),
  );

  // 🔥 新增：监听批量上传完成事件，自动刷新衣橱
  useEffect(() => {
    console.log("📡 Setting up wardrobe refresh listener");

    // 定义刷新处理函数
    const handleWardrobeRefresh = (categoryIds) => {
      console.log(
        "🔔 Wardrobe refresh requested",
        categoryIds ? `for categories: ${categoryIds}` : "",
      );

      // 清除相关类别的缓存
      if (Array.isArray(categoryIds)) {
        categoryIds.forEach((categoryId) => {
          clearCategoryCache(categoryId);
        });
      } else {
        // 如果没有指定类别，清除所有缓存
        clearCategoryCache();
      }

      // 刷新数据
      fetchAllClothingItems();

      // 如果当前在分类详情页，也刷新该页
      if (
        selectedCategory &&
        (!categoryIds || categoryIds.includes(selectedCategory.id))
      ) {
        console.log(
          "🔄 Refreshing current category view:",
          selectedCategory.id,
        );
        fetchCategoryItems(selectedCategory.id, true, false, true);
      }
    };

    // 注册全局事件监听器
    global.onWardrobeNeedsRefresh = handleWardrobeRefresh;

    // 清理函数
    return () => {
      console.log("📡 Removing wardrobe refresh listener");
      delete global.onWardrobeNeedsRefresh;
    };
  }, [selectedCategory, fetchAllClothingItems, fetchCategoryItems]);

  // 基本导航功能
  const handleCategoryPress = async (category) => {
    console.log("🔍 Category pressed:", category.name, "ID:", category.id);
    setSelectedCategory(category);
    await fetchCategoryItems(category.id, true, false, false);
    clearSearch();
  };

  const handleBackPress = () => {
    setSelectedCategory(null);
    setCategoryItems([]);
    setCategoryPagination({
      current_page: 1,
      per_page: 20,
      total: 0,
      total_pages: 0,
      has_next_page: false,
    });
  };

  const handleMainViewModeToggle = () => {
    setMainViewMode(mainViewMode === "grid" ? "row" : "grid");
  };

  const handleViewModeToggle = () => {
    setViewMode(viewMode === "grid" ? "row" : "grid");
  };

  const handleOrganizeToggle = () => {
    handleOrganizeModeToggle(setMainViewMode, setViewMode);
  };

  const handleItemPress = (item) => {
    if (isOrganizeMode) {
      console.log("🚫 Cannot view item details in organize mode");
      return;
    }

    console.log("🔍 handleItemPress called with item:", {
      id: item.id,
      name: item.name,
      category_id: item.category_id,
    });

    const uncategorizedCategory = categories.find(
      (cat) => cat.name === "未分类",
    );

    if (uncategorizedCategory) {
      const isUncategorized =
        item.category_id === uncategorizedCategory.id ||
        parseInt(item.category_id) === parseInt(uncategorizedCategory.id);

      if (isUncategorized) {
        console.log("✅ Opening edit modal for uncategorized item");
        setEditingItem(item);
        setEditModalVisible(true);
        setEditFromDetail(false); // 🔥 标记：直接编辑，不是从详情框
        return;
      }
    }

    console.log("➡️ Opening detail modal for categorized item");
    onItemPress(item, false);
  };

  // 🔥 修复1：处理来自详情模态框的编辑请求
  const handleDetailRequestEdit = (item) => {
    console.log("📝 [WARDROBE] Detail modal requested edit for:", {
      id: item.id,
      name: item.name,
    });

    // 🔥 新增：保存原始分类ID
    setEditingItemOriginalCategory(item.category_id);

    // 保存编辑请求
    setEditRequestItem(item);

    // 详情模态框会自动关闭，然后 useEffect 会检测到并打开编辑模态框
  };

  // 处理编辑完成
  const handleEditSaved = async (updatedItem) => {
    console.log("✅ [WARDROBE] Edit saved:", {
      id: updatedItem.id,
      oldCategory: editingItemOriginalCategory,
      newCategory: updatedItem.category_id,
      fromDetail: editFromDetail,
    });

    // 🚀 清除相关分类的缓存
    const categoriesToClear = new Set();

    // 清除新分类缓存
    if (updatedItem.category_id) {
      categoriesToClear.add(updatedItem.category_id);
    }

    // 清除旧分类缓存（如果分类发生了变化）
    if (
      editingItemOriginalCategory &&
      editingItemOriginalCategory !== updatedItem.category_id
    ) {
      categoriesToClear.add(editingItemOriginalCategory);
      console.log(
        "🔄 Category changed, clearing old category cache:",
        editingItemOriginalCategory,
      );
    }

    // 批量清除缓存
    categoriesToClear.forEach((categoryId) => {
      clearCategoryCache(categoryId);
      console.log("🗑️ Cleared cache for category:", categoryId);
    });

    // 先关闭编辑模态框
    setEditModalVisible(false);
    setEditingItem(null);
    setEditingItemOriginalCategory(null);

    // 刷新主列表数据
    await fetchAllClothingItems();

    // 🔥 如果在分类详情页，强制刷新分类数据
    if (selectedCategory) {
      console.log("🔄 Refreshing category view:", selectedCategory.id);
      await fetchCategoryItems(selectedCategory.id, true, false, true);
    }

    // 🔥 修复：如果是从详情框发起的编辑，返回详情框
    if (editFromDetail) {
      console.log("🔙 Returning to detail modal with updated item");

      // 延迟打开详情框，等待编辑框关闭动画完成
      setTimeout(() => {
        onItemPress(updatedItem, false);
        setEditFromDetail(false); // 重置标记
      }, 350);
    } else {
      setEditFromDetail(false); // 重置标记
    }
  };

  // 处理编辑模态框关闭
  const handleEditClose = () => {
    console.log("🔴 [WARDROBE] Closing edit modal");
    setEditModalVisible(false);
    setEditingItem(null);
    setEditingItemOriginalCategory(null);
    // 🔥 修复：不在这里重置 editFromDetail，让 handleEditSaved 来负责
    // 这样可以避免在保存流程中过早重置标记
    // setEditFromDetail(false); // ❌ 移除
  };

  // 处理衣物项目更新（抠图完成后等）
  const handleItemUpdated = (updatedItem) => {
    console.log("🔄 [WARDROBE] Item updated:", updatedItem.id);

    // 🚀 清除相关分类的缓存
    if (updatedItem.category_id) {
      clearCategoryCache(updatedItem.category_id);
    }

    // 刷新数据以获取最新状态
    fetchAllClothingItems();

    // 🔥 如果在分类详情页，也刷新分类数据
    if (selectedCategory) {
      fetchCategoryItems(selectedCategory.id, true, false, true);
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text style={{ color: "#6B7280" }}>加载中...</Text>
        </View>
      );
    }

    if (selectedCategory) {
      return (
        <CategoryItemsView
          categoryItems={categoryItems}
          viewMode={viewMode}
          selectedCategory={selectedCategory}
          isOutfitMode={false}
          isOrganizeMode={isOrganizeMode}
          onOrganizeItemSelect={handleOrganizeItemSelect}
          isOrganizeItemSelected={isOrganizeItemSelected}
          onItemPress={handleItemPress}
          refreshing={categoryRefreshing}
          onRefresh={onCategoryRefresh}
          loadingMore={categoryLoadingMore}
          hasMore={categoryPagination.has_next_page}
          onLoadMore={loadMoreCategoryItems}
          totalItems={categoryPagination.total}
          loadedItems={categoryItems.length}
          categoryLoading={categoryLoading}
        />
      );
    }

    if (mainViewMode === "grid") {
      return (
        <CategoryList
          categories={categories}
          groupedItems={groupedItems}
          onCategoryPress={handleCategoryPress}
          refreshing={refreshing}
          onRefresh={onRefresh}
          isOutfitMode={false}
          isOrganizeMode={isOrganizeMode}
          onOrganizeItemSelect={handleOrganizeItemSelect}
          isOrganizeItemSelected={isOrganizeItemSelected}
          onItemPress={handleItemPress}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          searchResults={searchResults} // 🔥 修复：直接传递searchResults
          searchResultCount={searchResultCount} // 🔥 修复：直接传递searchResultCount
          isSearching={isSearching}
          hasSearchQuery={hasSearchQuery}
          loadingMore={loadingMore}
          hasMore={hasMore}
          totalItems={stats?.totalItems || 0}
          loadedItems={stats?.loadedItems || clothingItems.length}
          onLoadMore={loadMore}
          enableInfiniteScroll={true}
          stats={stats}
        />
      );
    }

    return (
      <MainRowView
        categories={categories}
        groupedItems={groupedItems}
        onCategoryPress={handleCategoryPress}
        refreshing={refreshing}
        onRefresh={onRefresh}
        isOutfitMode={false}
        isOrganizeMode={isOrganizeMode}
        onOrganizeItemSelect={handleOrganizeItemSelect}
        isOrganizeItemSelected={isOrganizeItemSelected}
        onItemPress={handleItemPress}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        searchResults={searchResults}
        searchResultCount={searchResultCount}
        isSearching={isSearching}
        hasSearchQuery={hasSearchQuery}
        loadingMore={loadingMore}
        hasMore={hasMore}
        totalItems={stats?.totalItems || 0}
        loadedItems={stats?.loadedItems || clothingItems.length}
        onLoadMore={loadMore}
        stats={stats}
        // 🔥 新增：分类行分页支持
        categoryRowDataCache={categoryRowDataCache}
        categoryRowLoadingStates={categoryRowLoadingStates}
        onLoadMoreCategoryRow={loadMoreCategoryRow}
      />
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <StatusBar style="dark" />

      <WardrobeHeader
        selectedCategory={selectedCategory}
        groupedItems={
          selectedCategory
            ? { [selectedCategory.id]: categoryItems }
            : groupedItems
        }
        mainViewMode={mainViewMode}
        viewMode={viewMode}
        isOutfitMode={false}
        selectedItems={{}}
        saving={false}
        isOrganizeMode={isOrganizeMode}
        organizeSelectedCount={getOrganizeSelectedCount()}
        onMenuPress={() => setMenuVisible(true)}
        onBackPress={handleBackPress}
        onMainViewModeToggle={handleMainViewModeToggle}
        onViewModeToggle={handleViewModeToggle}
        onOrganizeModeToggle={handleOrganizeToggle}
        onSaveOutfit={null}
        onShowOrganizeActions={handleShowOrganizeActions}
        stats={
          selectedCategory
            ? {
                ...stats,
                totalItems: categoryPagination.total,
                loadedItems: categoryItems.length,
              }
            : stats
        }
      />

      <OrganizeActionsModal
        visible={organizeModalVisible}
        onClose={() => setOrganizeModalVisible(false)}
        selectedCount={organizeSelectedItems.length}
        onCategoryAdjust={handleBatchCategoryAdjust}
        onFavorite={handleBatchFavorite}
        onDelete={() => handleBatchDelete(fetchAllClothingItems)}
        busy={organizeBusy}
      />

      <FavoriteCategoryModal
        visible={favoriteModalVisible}
        onClose={() => setFavoriteModalVisible(false)}
        selectedCount={organizeSelectedItems.length}
        selectedCategory={organizeCategory}
        selectedSeason={organizeSeason}
        onCategoryChange={setOrganizeCategory}
        onSeasonChange={setOrganizeSeason}
        onConfirm={handleConfirmBatchFavorite}
        busy={organizeBusy}
      />

      <CategoryAdjustModal
        visible={categoryAdjustModalVisible}
        onClose={() => setCategoryAdjustModalVisible(false)}
        selectedCount={adjustingItems.length}
        categories={categories}
        onCategorySelect={(categoryId) =>
          handleConfirmCategoryAdjust(categoryId, fetchAllClothingItems)
        }
        busy={adjustBusy}
      />

      <View style={{ flex: 1 }}>{renderContent()}</View>

      <SideMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />

      {/* 🔥 修复1：详情模态框 - 添加 onRequestEdit 回调 */}
      <ClothingItemDetailModal
        visible={itemDetailVisible}
        onClose={handleCloseItemDetail}
        item={selectedItem}
        showFavoriteButton={true}
        onItemUpdated={handleItemUpdated}
        onRequestEdit={handleDetailRequestEdit}
      />

      {/* 🔥 修复1：编辑模态框 - 独立管理在顶层 */}
      <ClothingItemEditModal
        visible={editModalVisible}
        onClose={handleEditClose}
        item={editingItem}
        onSaved={handleEditSaved}
      />
    </View>
  );
}
