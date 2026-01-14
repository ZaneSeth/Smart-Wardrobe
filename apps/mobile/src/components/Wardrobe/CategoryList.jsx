import React from "react";
import {
  View,
  FlatList,
  RefreshControl,
  Text,
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SearchBar } from "./SearchBar";
import { CategoryCard } from "./CategoryCard";
import { ClothingItemListCard } from "./ClothingItemListCard";
import { LoadMoreButton } from "./LoadMoreButton"; // 🔥 新增分页组件

export function CategoryList({
  categories,
  groupedItems,
  onCategoryPress,
  refreshing,
  onRefresh,
  isOutfitMode = false,
  isOrganizeMode = false,
  onItemSelect = null,
  isItemSelected = null,
  onOrganizeItemSelect = null,
  isOrganizeItemSelected = null,
  onItemPress = null,
  // 新增搜索相关props
  searchQuery = "",
  onSearchChange = null,
  searchResults = [],
  searchResultCount = 0,
  isSearching = false,
  hasSearchQuery = false,
  // 🔥 新增分页相关props
  loadingMore = false,
  hasMore = false,
  totalItems = 0,
  loadedItems = 0,
  onLoadMore = null,
  enableInfiniteScroll = false, // 是否启用无限滚动
  stats = null, // 分页统计信息
}) {
  const insets = useSafeAreaInsets();

  // 🔥 新增：获取分类的准确数量 - 优先使用统计API数据
  const getCategoryItemCount = (categoryId) => {
    // 优先使用统计API中的分类分解数据
    if (stats?.categoryBreakdown) {
      const categoryStats = stats.categoryBreakdown.find(
        (cat) => cat.category_id === categoryId,
      );
      if (categoryStats) {
        return categoryStats.item_count;
      }
    }

    // 备选：使用当前加载的groupedItems
    return groupedItems[categoryId]?.length || 0;
  };

  // 🔥 优化：添加loading状态，避免快速切换导致闪退
  // 如果正在搜索，不要立即显示空结果状态
  const showSearchResults = hasSearchQuery && searchResults.length > 0;
  const showEmptySearch =
    hasSearchQuery && searchResults.length === 0 && !isSearching; // 🔥 只有搜索完成才显示空结果
  const showSearchLoading = hasSearchQuery && isSearching; // 🔥 新增搜索加载状态

  // 🔥 处理滚动到底部时的无限加载
  const handleEndReached = () => {
    if (enableInfiniteScroll && hasMore && !loadingMore && onLoadMore) {
      console.log("🔄 Infinite scroll triggered");
      onLoadMore();
    }
  };

  // 🔥 修复：获取当前应该显示的统计数据
  const getCurrentStats = () => {
    // 🔥 搜索模式：使用搜索结果的统计
    if (showSearchResults) {
      return {
        totalItems: searchResultCount,
        loadedItems: searchResults.length,
        currentPage: 1, // 搜索结果暂不支持分页
        totalPages: 1,
        hasMore: false,
        lightweight: false,
      };
    }

    // 🔥 正常模式：使用全局统计
    return (
      stats || {
        totalItems: totalItems,
        loadedItems: loadedItems,
        hasMore: hasMore,
      }
    );
  };

  // 🔥 渲染分页信息和加载更多按钮
  const renderFooter = () => {
    const currentStats = getCurrentStats();

    // 🔥 修复：搜索模式下不显示加载更多（因为搜索结果一次性返回）
    if (showSearchResults) {
      return null;
    }

    // 只在有更多数据时显示
    if (!currentStats.hasMore && !hasMore) {
      return null;
    }

    return (
      <LoadMoreButton
        loading={loadingMore}
        hasMore={currentStats.hasMore || hasMore}
        onLoadMore={!enableInfiniteScroll ? onLoadMore : null}
        totalItems={currentStats.totalItems}
        loadedItems={currentStats.loadedItems}
        style={{ paddingBottom: insets.bottom }}
      />
    );
  };

  // 🔥 渲染分页状态指示器（搜索结果顶部）
  const renderHeader = () => {
    const currentStats = getCurrentStats();

    // 🔥 修复：搜索模式显示搜索统计，非搜索模式不显示header
    if (!showSearchResults) return null;

    return (
      <View
        style={{
          paddingHorizontal: 20,
          paddingVertical: 12,
          backgroundColor: "#F0FDF4",
          marginHorizontal: 16,
          marginTop: 8,
          borderRadius: 8,
          borderLeftWidth: 3,
          borderLeftColor: "#10B981",
        }}
      >
        <Text style={{ fontSize: 13, color: "#065F46", fontWeight: "500" }}>
          📊 搜索结果
        </Text>
        <View style={{ marginTop: 4, gap: 2 }}>
          <Text style={{ fontSize: 12, color: "#047857" }}>
            找到 {currentStats.totalItems} 个匹配结果
          </Text>
          {currentStats.totalItems > 0 && (
            <Text style={{ fontSize: 12, color: "#047857" }}>
              正在显示全部 {currentStats.loadedItems} 件衣物
            </Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior="height"
      enabled={false} // 禁用自动键盘避让
    >
      <View style={{ flex: 1 }}>
        <SearchBar
          onSearchChange={onSearchChange}
          searchResultCount={hasSearchQuery ? searchResultCount : null}
        />

        {/* 🔥 新增：搜索加载状态 */}
        {showSearchLoading ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 40,
            }}
          >
            <Text
              style={{
                fontSize: 48,
                marginBottom: 16,
              }}
            >
              🔍
            </Text>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                color: "#374151",
                textAlign: "center",
                marginBottom: 8,
              }}
            >
              正在搜索...
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: "#6B7280",
                textAlign: "center",
                lineHeight: 20,
              }}
            >
              请稍候
            </Text>
          </View>
        ) : showEmptySearch ? (
          // 空搜索结果状态
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 40,
            }}
          >
            <Text
              style={{
                fontSize: 48,
                marginBottom: 16,
              }}
            >
              🔍
            </Text>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                color: "#374151",
                textAlign: "center",
                marginBottom: 8,
              }}
            >
              没有找到相关衣物
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: "#6B7280",
                textAlign: "center",
                lineHeight: 20,
              }}
            >
              尝试更换搜索关键词，或检查衣物信息是否完整
            </Text>
          </View>
        ) : showSearchResults ? (
          // 搜索结果列表
          <FlatList
            key="search-results-grid"
            data={searchResults}
            renderItem={({ item, index }) => (
              <ClothingItemListCard
                item={item}
                index={index}
                isOutfitMode={isOutfitMode}
                isOrganizeMode={isOrganizeMode}
                onItemSelect={onItemSelect}
                isItemSelected={isItemSelected ? isItemSelected(item) : false}
                onOrganizeItemSelect={onOrganizeItemSelect}
                isOrganizeItemSelected={
                  isOrganizeItemSelected ? isOrganizeItemSelected(item) : false
                }
                onItemPress={onItemPress}
              />
            )}
            keyExtractor={(item) => `search-grid-${item.id}`}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            contentContainerStyle={{
              paddingTop: 10,
              paddingBottom: 20, // 减少底部padding，footer会处理
            }}
            keyboardShouldPersistTaps="handled" // 重要：处理键盘点击行为
            keyboardDismissMode="on-drag" // 滑动时收起键盘
            // 🔥 分页支持
            ListHeaderComponent={renderHeader}
            ListFooterComponent={renderFooter}
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.3} // 距离底部30%时触发
          />
        ) : (
          // 默认分类网格视图
          <FlatList
            key="main-grid"
            data={categories}
            renderItem={({ item: category, index }) => {
              // 🔥 使用统一的数量计算函数
              const itemCount = getCategoryItemCount(category.id);
              const isLastOdd =
                index === categories.length - 1 && categories.length % 2 === 1;

              return (
                <CategoryCard
                  category={category}
                  index={index}
                  itemCount={itemCount}
                  onPress={() => onCategoryPress(category)}
                  isLastOdd={isLastOdd}
                  isOutfitMode={isOutfitMode}
                  isOrganizeMode={isOrganizeMode}
                  groupedItems={groupedItems}
                  onItemSelect={onItemSelect}
                  isItemSelected={isItemSelected}
                  onOrganizeItemSelect={onOrganizeItemSelect}
                  isOrganizeItemSelected={isOrganizeItemSelected}
                  onItemPress={onItemPress}
                />
              );
            }}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            columnWrapperStyle={{
              justifyContent: "space-between",
              paddingHorizontal: 20,
            }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            contentContainerStyle={{
              paddingBottom: insets.bottom + 100, // 🔥 修复：为85px TAB栏留出空间
            }}
            keyboardShouldPersistTaps="handled" // 重要：处理键盘点击行为
            keyboardDismissMode="on-drag" // 滑动时收起键盘
            // 🔥 主页面也支持分页（如果有数据的话）
            ListFooterComponent={stats ? renderFooter : null}
            onEndReached={!showSearchResults ? handleEndReached : null}
            onEndReachedThreshold={0.3}
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
