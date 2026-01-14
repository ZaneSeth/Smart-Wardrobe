import React from "react";
import {
  FlatList,
  View,
  Text,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image } from "expo-image";
import Animated, { FadeInDown } from "react-native-reanimated";
import { ClothingItemCard } from "./ClothingItemCard";
import { getColorFromHex } from "@/utils/wardrobe/colorUtils";
import { GradientImageBackground } from "./GradientImageBackground";

// Inline ClothingItemListCard component
const ClothingItemListCard = ({
  item,
  index,
  isOutfitMode = false,
  isOrganizeMode = false,
  onItemSelect = null,
  isItemSelected = false,
  onOrganizeItemSelect = null,
  isOrganizeItemSelected = false,
  categoryId = null,
  onItemPress = null,
}) => {
  const currentIsSelected = isOrganizeMode
    ? isOrganizeItemSelected
    : isItemSelected;
  const selectionColor = isOrganizeMode ? "#8B5CF6" : "#F59E0B";
  const selectionLightColor = isOrganizeMode ? "#EDE9FE" : "#FEF3C7";

  const getDisplayImageUrl = () => {
    if (item.processed_image_url) return item.processed_image_url;
    if (item.background_removal?.processed_image_url)
      return item.background_removal.processed_image_url;
    if (item.image_url) return item.image_url;
    return null;
  };

  const displayImageUrl = getDisplayImageUrl();
  const hasProcessedImage =
    item.processed_image_url || item.background_removal?.processed_image_url;

  const handlePress = () => {
    if (isOutfitMode && onItemSelect && categoryId) {
      onItemSelect(item, categoryId);
    } else if (isOrganizeMode && onOrganizeItemSelect) {
      onOrganizeItemSelect(item);
    } else if (!isOutfitMode && !isOrganizeMode && onItemPress) {
      onItemPress(item);
    }
  };

  const isClickable =
    (isOutfitMode && onItemSelect) ||
    (isOrganizeMode && onOrganizeItemSelect) ||
    (!isOutfitMode && !isOrganizeMode && onItemPress);

  return (
    <Animated.View
      key={`list-item-${item.id}`}
      entering={FadeInDown.delay(index * 30)}
      style={{
        marginHorizontal: 16,
        marginBottom: 8,
        borderRadius: 12,
        overflow: "hidden",
      }}
    >
      <TouchableOpacity
        style={{
          backgroundColor: currentIsSelected ? selectionLightColor : "#FFFFFF",
          borderRadius: 12,
          padding: 10,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 4,
          elevation: 2,
          borderWidth: currentIsSelected ? 3 : 1,
          borderColor: currentIsSelected ? selectionColor : "#E5E7EB",
          opacity:
            (isOutfitMode || isOrganizeMode) && !currentIsSelected ? 0.7 : 1,
          transform: [{ scale: currentIsSelected ? 1.01 : 1 }],
          flexDirection: "row",
          alignItems: "center",
        }}
        onPress={handlePress}
        disabled={!isClickable}
      >
        <View style={{ position: "relative" }}>
          {hasProcessedImage && (
            <View
              style={{
                position: "absolute",
                top: -4,
                right: -4,
                backgroundColor: "#10B981",
                borderRadius: 8,
                paddingHorizontal: 4,
                paddingVertical: 1,
                zIndex: 1,
              }}
            >
              <Text
                style={{ fontSize: 7, color: "#FFFFFF", fontWeight: "600" }}
              >
                抠图
              </Text>
            </View>
          )}
          <GradientImageBackground
            item={item}
            displayImageUrl={displayImageUrl}
            hasProcessedImage={hasProcessedImage}
            contentFit="contain"
            style={{
              width: 100,
              height: 100,
              borderRadius: 8,
              overflow: "hidden",
              borderWidth: currentIsSelected ? 2 : 0,
              borderColor: currentIsSelected ? selectionColor : "transparent",
            }}
          >
            {!displayImageUrl && (
              <View
                style={{
                  width: "100%",
                  height: "100%",
                  backgroundColor: getColorFromHex(item.color),
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <View
                  style={{
                    backgroundColor: "rgba(255,255,255,0.8)",
                    borderRadius: 12,
                    padding: 6,
                  }}
                >
                  <Text style={{ fontSize: 16, color: "#111827" }}>衣</Text>
                </View>
              </View>
            )}
          </GradientImageBackground>
        </View>
        <View style={{ flex: 1, marginLeft: 12, justifyContent: "center" }}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: currentIsSelected ? selectionColor : "#111827",
              marginBottom: 4,
            }}
            numberOfLines={1}
          >
            {item.name || "未命名"}
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: currentIsSelected
                ? isOrganizeMode
                  ? "#7C3AED"
                  : "#D97706"
                : "#6B7280",
              marginBottom: 6,
            }}
            numberOfLines={1}
          >
            {item.brand || "未知品牌"}
          </Text>

          {/* 编号显示 - 与网格显示保持一致 */}
          {!isOutfitMode && !isOrganizeMode && (
            <View
              style={{
                alignSelf: "flex-start",
                paddingVertical: 4,
                paddingHorizontal: 8,
                borderRadius: 10,
                backgroundColor: "#3B82F6",
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  color: "#FFFFFF",
                  fontWeight: "700",
                  letterSpacing: 0.5,
                }}
              >
                {item.item_number || "N/A"}
              </Text>
            </View>
          )}
        </View>
        <View style={{ alignItems: "center", justifyContent: "center" }}>
          {isOutfitMode && (
            <View
              style={{
                paddingVertical: 6,
                paddingHorizontal: 10,
                borderRadius: 8,
                backgroundColor: currentIsSelected ? selectionColor : "#F3F4F6",
                minWidth: 60,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  color: currentIsSelected ? "#FFFFFF" : "#9CA3AF",
                  textAlign: "center",
                  fontWeight: "600",
                }}
              >
                {currentIsSelected ? "已选择" : "点击选择"}
              </Text>
            </View>
          )}
          {isOrganizeMode && (
            <View
              style={{
                paddingVertical: 6,
                paddingHorizontal: 10,
                borderRadius: 8,
                backgroundColor: currentIsSelected ? selectionColor : "#F3F4F6",
                minWidth: 60,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  color: currentIsSelected ? "#FFFFFF" : "#9CA3AF",
                  textAlign: "center",
                  fontWeight: "600",
                }}
              >
                {currentIsSelected ? "已选中" : "选择"}
              </Text>
            </View>
          )}
          {!isOutfitMode && !isOrganizeMode && onItemPress && (
            <View
              style={{
                paddingVertical: 6,
                paddingHorizontal: 8,
                borderRadius: 8,
                backgroundColor: "#F3F4F6",
              }}
            >
              <Text
                style={{ fontSize: 14, color: "#9CA3AF", textAlign: "center" }}
              >
                ›
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export function CategoryItemsView({
  categoryItems,
  viewMode,
  selectedCategory,
  isOutfitMode = false,
  isOrganizeMode = false,
  onItemSelect = null,
  isItemSelected = null,
  onOrganizeItemSelect = null,
  isOrganizeItemSelected = null,
  onItemPress = null,
  // 🔥 新增：分页和刷新支持
  refreshing = false,
  onRefresh = null,
  loadingMore = false,
  hasMore = false,
  onLoadMore = null,
  totalItems = 0,
  loadedItems = 0,
  categoryLoading = false,
}) {
  const insets = useSafeAreaInsets();

  // 空状态显示
  if (categoryItems.length === 0 && !categoryLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 40,
        }}
      >
        <Text style={{ fontSize: 48, marginBottom: 16 }}>👕</Text>
        <Text
          style={{
            fontSize: 18,
            fontWeight: "600",
            color: "#374151",
            textAlign: "center",
            marginBottom: 8,
          }}
        >
          「{selectedCategory?.name}」暂无衣物
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: "#6B7280",
            textAlign: "center",
            lineHeight: 20,
          }}
        >
          添加一些衣物到这个分类中吧
        </Text>
      </View>
    );
  }

  // 🔥 加载状态显示（首次加载时）
  if (categoryLoading && categoryItems.length === 0) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 40,
        }}
      >
        <Text style={{ fontSize: 48, marginBottom: 16 }}>⏳</Text>
        <Text
          style={{
            fontSize: 16,
            color: "#6B7280",
            textAlign: "center",
          }}
        >
          正在加载「{selectedCategory?.name}」中的衣物...
        </Text>
      </View>
    );
  }

  // 🔥 渲染分页信息
  const renderFooter = () => {
    if (loadingMore) {
      return (
        <View style={{ padding: 20, alignItems: "center" }}>
          <Text style={{ color: "#6B7280", fontSize: 14 }}>加载中...</Text>
        </View>
      );
    }

    if (hasMore && onLoadMore && categoryItems.length > 0) {
      return (
        <TouchableOpacity
          style={{
            margin: 20,
            backgroundColor: "#F3F4F6",
            borderRadius: 12,
            padding: 16,
            alignItems: "center",
            borderWidth: 1,
            borderColor: "#E5E7EB",
          }}
          onPress={onLoadMore}
        >
          <Text style={{ color: "#6B7280", fontSize: 14, fontWeight: "500" }}>
            加载更多 ({loadedItems}/{totalItems})
          </Text>
        </TouchableOpacity>
      );
    }

    if (categoryItems.length > 0 && totalItems > loadedItems) {
      return (
        <View style={{ padding: 20, alignItems: "center" }}>
          <Text style={{ color: "#9CA3AF", fontSize: 12 }}>
            已显示 {loadedItems} / {totalItems} 件衣物
          </Text>
        </View>
      );
    }

    return null;
  };

  // 🔥 渲染头部信息（显示总数等）
  const renderHeader = () => {
    if (totalItems > 0) {
      return (
        <View
          style={{
            paddingHorizontal: 20,
            paddingVertical: 12,
            backgroundColor: "#F8FAFC",
            marginBottom: 8,
            borderBottomWidth: 1,
            borderBottomColor: "#E2E8F0",
          }}
        >
          <Text style={{ fontSize: 13, color: "#64748B", textAlign: "center" }}>
            📊 共 {totalItems} 件衣物，已加载 {loadedItems} 件
            {hasMore && " • 滑动到底部查看更多"}
          </Text>
        </View>
      );
    }
    return null;
  };

  if (viewMode === "grid") {
    return (
      <FlatList
        key={`category-grid-${selectedCategory.id}-${viewMode}`}
        data={categoryItems}
        renderItem={({ item, index }) => (
          <ClothingItemCard
            item={item}
            index={index}
            isOutfitMode={isOutfitMode}
            isOrganizeMode={isOrganizeMode}
            onItemSelect={onItemSelect}
            isItemSelected={
              isItemSelected ? isItemSelected(item, selectedCategory.id) : false
            }
            onOrganizeItemSelect={onOrganizeItemSelect}
            isOrganizeItemSelected={
              isOrganizeItemSelected ? isOrganizeItemSelected(item) : false
            }
            categoryId={selectedCategory.id}
            onItemPress={onItemPress}
          />
        )}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: "space-between" }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 8, // 减少顶部间距，header会提供间距
          paddingBottom: insets.bottom + 100, // 🔥 修复：为85px TAB栏留出空间
        }}
        // 🔥 新增分页支持
        refreshControl={
          onRefresh ? (
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          ) : null
        }
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        onEndReached={hasMore && onLoadMore ? onLoadMore : null}
        onEndReachedThreshold={0.3}
      />
    );
  } else {
    return (
      <FlatList
        key={`category-list-${selectedCategory.id}-${viewMode}`}
        data={categoryItems}
        renderItem={({ item, index }) => (
          <ClothingItemListCard
            item={item}
            index={index}
            isOutfitMode={isOutfitMode}
            isOrganizeMode={isOrganizeMode}
            onItemSelect={onItemSelect}
            isItemSelected={
              isItemSelected ? isItemSelected(item, selectedCategory.id) : false
            }
            onOrganizeItemSelect={onOrganizeItemSelect}
            isOrganizeItemSelected={
              isOrganizeItemSelected ? isOrganizeItemSelected(item) : false
            }
            categoryId={selectedCategory.id}
            onItemPress={onItemPress}
          />
        )}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: 8, // 减少顶部间距，header会提供间距
          paddingBottom: insets.bottom + 100, // 🔥 修复：为85px TAB栏留出空间
        }}
        // 🔥 新增分页支持
        refreshControl={
          onRefresh ? (
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          ) : null
        }
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        onEndReached={hasMore && onLoadMore ? onLoadMore : null}
        onEndReachedThreshold={0.3}
      />
    );
  }
}
