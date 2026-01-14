import React from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { HorizontalClothingItem } from "./HorizontalClothingItem";

export function CategoryRow({
  category,
  categoryItems,
  onViewAll,
  isOutfitMode = false,
  isOrganizeMode = false,
  onItemSelect = null,
  isItemSelected = null,
  onOrganizeItemSelect = null,
  isOrganizeItemSelected = null,
  onItemPress = null,
  stats = null,
  // 🔥 新增：横向分页支持
  isLoadingMore = false,
  dataCache = null,
  onLoadMore = null,
}) {
  // 🔥 所有 hooks 必须在组件顶部调用
  const loadingTimeoutRef = React.useRef(null);

  // 🔥 处理加载更多 - 添加防抖和节流
  const handleLoadMore = React.useCallback(() => {
    // 防止在没有 category 时调用
    if (!category?.id || !onLoadMore) return;

    // 清除之前的超时
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
    }

    // 防抖：延迟200ms执行
    loadingTimeoutRef.current = setTimeout(() => {
      // 重新检查条件
      const hasMore = dataCache?.pagination?.has_next_page || false;
      if (onLoadMore && hasMore && !isLoadingMore) {
        console.log("📄 [CategoryRow] Loading more for category:", category.id);
        onLoadMore(category.id);
      }
    }, 200);
  }, [
    onLoadMore,
    dataCache?.pagination?.has_next_page,
    isLoadingMore,
    category?.id,
  ]);

  // 🔥 清理超时
  React.useEffect(() => {
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  // 🔥 新增：防止组件崩溃的安全检查（在所有hooks之后）
  if (!category || !category.id) {
    console.error("❌ CategoryRow: Invalid category", category);
    return null;
  }

  const selectedItem = categoryItems.find(
    (item) => isItemSelected && isItemSelected(item, category.id),
  );

  const organizeSelectedCount = isOrganizeMode
    ? categoryItems.filter(
        (item) => isOrganizeItemSelected && isOrganizeItemSelected(item),
      ).length
    : 0;

  const getCategoryItemCount = () => {
    if (stats?.categoryBreakdown) {
      const categoryStats = stats.categoryBreakdown.find(
        (cat) => cat.category_id === category.id,
      );
      if (categoryStats) {
        return categoryStats.item_count;
      }
    }
    return categoryItems.length;
  };

  const totalCategoryItems = getCategoryItemCount();

  // 🔥 使用缓存数据（如果有且有效），否则使用传入的categoryItems
  const displayItems =
    dataCache?.items &&
    Array.isArray(dataCache.items) &&
    dataCache.items.length > 0
      ? dataCache.items
      : categoryItems || [];

  const loadedCount = displayItems.length;
  const hasMoreItems =
    dataCache?.pagination?.has_next_page || totalCategoryItems > loadedCount;

  return (
    <View style={{ marginBottom: 24 }}>
      {/* 类别标题区域 */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
          paddingHorizontal: 20,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text style={{ fontSize: 12, marginRight: 8 }}>
            {category.icon || "👕"}
          </Text>
          <Text style={{ fontSize: 18, fontWeight: "bold", color: "#111827" }}>
            {category.name}
          </Text>
          <Text style={{ fontSize: 14, color: "#6B7280", marginLeft: 8 }}>
            ({totalCategoryItems} 件)
          </Text>
          {/* 🔥 显示已加载数量 */}
          {hasMoreItems && (
            <Text style={{ fontSize: 12, color: "#9CA3AF", marginLeft: 4 }}>
              已显示 {loadedCount}
            </Text>
          )}
          {isOutfitMode && selectedItem && (
            <View
              style={{
                backgroundColor: "#F59E0B",
                borderRadius: 8,
                paddingHorizontal: 8,
                paddingVertical: 2,
                marginLeft: 8,
              }}
            >
              <Text
                style={{ fontSize: 12, color: "#FFFFFF", fontWeight: "600" }}
              >
                已选择
              </Text>
            </View>
          )}
          {isOrganizeMode && organizeSelectedCount > 0 && (
            <View
              style={{
                backgroundColor: "#8B5CF6",
                borderRadius: 8,
                paddingHorizontal: 8,
                paddingVertical: 2,
                marginLeft: 8,
              }}
            >
              <Text
                style={{ fontSize: 12, color: "#FFFFFF", fontWeight: "600" }}
              >
                已选{organizeSelectedCount}件
              </Text>
            </View>
          )}
        </View>
        <TouchableOpacity onPress={onViewAll}>
          <Text style={{ fontSize: 14, color: "#F59E0B", fontWeight: "500" }}>
            查看全部
          </Text>
        </TouchableOpacity>
      </View>

      {/* 淡影分隔背景区域 */}
      <View
        style={{
          backgroundColor: "rgba(0, 0, 0, 0.03)",
          borderRadius: 12,
          marginHorizontal: 16,
          paddingVertical: 16,
          paddingHorizontal: 4,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 2,
          elevation: 1,
        }}
      >
        {/* 🔥 使用 FlatList 显示所有已加载的衣物 */}
        {displayItems.length > 0 ? (
          <FlatList
            horizontal={true}
            data={displayItems}
            renderItem={({ item }) => (
              <HorizontalClothingItem
                key={item.id}
                item={item}
                isOutfitMode={isOutfitMode}
                isOrganizeMode={isOrganizeMode}
                onItemSelect={onItemSelect}
                isItemSelected={
                  isItemSelected ? isItemSelected(item, category.id) : false
                }
                onOrganizeItemSelect={onOrganizeItemSelect}
                isOrganizeItemSelected={
                  isOrganizeItemSelected ? isOrganizeItemSelected(item) : false
                }
                categoryId={category.id}
                onItemPress={onItemPress}
              />
            )}
            keyExtractor={(item) => item.id.toString()}
            showsHorizontalScrollIndicator={false}
            bounces={true}
            contentContainerStyle={{
              paddingHorizontal: 16,
            }}
            style={{
              height: 185,
            }}
            // 🔥 新增：横向滚动到底部时加载更多
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.5}
            ListFooterComponent={
              isLoadingMore ? (
                <View
                  style={{
                    width: 120,
                    height: 160,
                    justifyContent: "center",
                    alignItems: "center",
                    marginLeft: 12,
                  }}
                >
                  <Text style={{ fontSize: 12, color: "#9CA3AF" }}>
                    加载中...
                  </Text>
                </View>
              ) : hasMoreItems ? (
                <TouchableOpacity
                  style={{
                    width: 120,
                    height: 160,
                    justifyContent: "center",
                    alignItems: "center",
                    marginLeft: 12,
                    backgroundColor: "#F3F4F6",
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: "#E5E7EB",
                    borderStyle: "dashed",
                  }}
                  onPress={handleLoadMore}
                >
                  <Text style={{ fontSize: 24, marginBottom: 4 }}>⋯</Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: "#6B7280",
                      textAlign: "center",
                    }}
                  >
                    加载更多{"\n"}({totalCategoryItems - loadedCount}件)
                  </Text>
                </TouchableOpacity>
              ) : null
            }
          />
        ) : (
          <View
            style={{
              width: 200,
              height: 120,
              justifyContent: "center",
              alignItems: "center",
              marginLeft: 16,
            }}
          >
            <Text
              style={{ fontSize: 14, color: "#9CA3AF", textAlign: "center" }}
            >
              暂无{category.name}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
