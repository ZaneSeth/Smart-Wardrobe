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
import { CategoryRow } from "./CategoryRow";
import { ClothingItemListCard } from "./ClothingItemListCard";

export function MainRowView({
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
  searchQuery = "",
  onSearchChange = null,
  searchResults = [],
  searchResultCount = 0,
  isSearching = false,
  hasSearchQuery = false,
  stats = null,
  // 🔥 更新：分类行分页相关props
  categoryRowDataCache = { current: {} },
  categoryRowLoadingStates = {},
  onLoadMoreCategoryRow = null,
}) {
  const insets = useSafeAreaInsets();

  const displayData = hasSearchQuery ? searchResults : categories;
  const showSearchResults = hasSearchQuery && searchResults.length > 0;
  const showEmptySearch =
    hasSearchQuery && searchResults.length === 0 && !isSearching;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="height" enabled={false}>
      <View style={{ flex: 1 }}>
        <SearchBar
          onSearchChange={onSearchChange}
          searchResultCount={hasSearchQuery ? searchResultCount : null}
        />

        {showEmptySearch ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 40,
            }}
          >
            <Text style={{ fontSize: 48, marginBottom: 16 }}>🔍</Text>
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
          <FlatList
            key="search-results"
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
            keyExtractor={(item) => `search-${item.id}`}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            contentContainerStyle={{
              paddingTop: 10,
              paddingBottom: insets.bottom + 100,
            }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          />
        ) : (
          <FlatList
            key="main-row"
            data={categories}
            renderItem={({ item: category }) => {
              const categoryItems = groupedItems[category.id] || [];
              const dataCache =
                categoryRowDataCache?.current?.[category.id] || null;
              const isLoadingMore =
                categoryRowLoadingStates[category.id] || false;

              return (
                <CategoryRow
                  category={category}
                  categoryItems={categoryItems}
                  onViewAll={() => onCategoryPress(category)}
                  isOutfitMode={isOutfitMode}
                  isOrganizeMode={isOrganizeMode}
                  onItemSelect={onItemSelect}
                  isItemSelected={isItemSelected}
                  onOrganizeItemSelect={onOrganizeItemSelect}
                  isOrganizeItemSelected={isOrganizeItemSelected}
                  onItemPress={onItemPress}
                  stats={stats}
                  // 🔥 修复：传递正确的缓存数据
                  isLoadingMore={isLoadingMore}
                  dataCache={dataCache}
                  onLoadMore={onLoadMoreCategoryRow}
                />
              );
            }}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            contentContainerStyle={{
              paddingTop: 20,
              paddingBottom: insets.bottom + 100,
            }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
