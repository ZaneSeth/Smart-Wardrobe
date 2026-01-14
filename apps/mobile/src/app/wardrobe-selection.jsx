import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Check, ShoppingBag, Package, X } from "lucide-react-native";
import { Image } from "expo-image";
import { SearchBar } from "@/components/Wardrobe/SearchBar";
import {
  useWardrobeSearch,
  useLocalSearch,
} from "@/utils/wardrobe/useWardrobeSearch";
import { cachedFetch } from "@/utils/apiCache";

export default function WardrobeSelectionScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  // 🔥 定义类别顺序（与衣橱页面保持一致）
  const CATEGORY_ORDER = [
    "上装",
    "下装",
    "套装",
    "外套",
    "鞋子",
    "包包",
    "配饰",
    "未分类",
  ];

  // Add refs to track ongoing requests
  const mountedRef = useRef(true);

  // 安全的参数解析，避免崩溃
  let initialSelectedIds = [];
  try {
    if (
      params.selectedClothing &&
      typeof params.selectedClothing === "string"
    ) {
      initialSelectedIds = JSON.parse(params.selectedClothing);
    }
  } catch (error) {
    console.log("Failed to parse selectedClothing parameter:", error);
    initialSelectedIds = [];
  }

  const [clothingItems, setClothingItems] = useState([]);
  const [selectedClothing, setSelectedClothing] = useState(initialSelectedIds);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);

  // 搜索功能
  const {
    searchQuery,
    isSearching,
    searchResults,
    searchResultCount,
    handleSearchChange,
    hasQuery: hasSearchQuery,
  } = useWardrobeSearch();

  // 本地搜索功能（在已加载的数据中搜索）
  const {
    localSearchQuery,
    setLocalSearchQuery,
    filteredItems: localFilteredItems,
    resultCount: localResultCount,
    isFiltering: isLocalFiltering,
  } = useLocalSearch(clothingItems);

  // 获取衣物数据
  useEffect(() => {
    const abortController = new AbortController();

    const fetchData = async () => {
      try {
        await fetchClothingItems(abortController.signal);
        await fetchCategories(abortController.signal);
      } catch (error) {
        // 只有在非取消错误时才处理错误
        if (error.name !== "AbortError") {
          console.error("❌ Error in data fetching:", error);
        }
      }
    };

    fetchData();

    // Cleanup function to prevent memory leaks
    return () => {
      mountedRef.current = false;
      abortController.abort(); // 取消所有挂起的请求
    };
  }, []);

  const fetchClothingItems = async (signal) => {
    try {
      console.log("🔍 Fetching clothing items from API...");

      // 🔥 修复：请求所有衣物，用于选择页面
      // 使用更大的limit值，确保用户能看到所有衣物
      const params = new URLSearchParams({
        limit: "200", // 🔥 增加到200件，覆盖大多数衣橱
        lightweight: "true", // 🔥 使用轻量级模式，提升性能
        page: "1",
      });

      // Use cachedFetch which already handles response parsing
      const data = await cachedFetch(`/api/clothing?${params.toString()}`, {
        signal,
      });

      // 检查组件是否仍然挂载
      if (!mountedRef.current) {
        console.log("🚫 Component unmounted, cancelling clothing request");
        return;
      }

      console.log("📦 API response structure:", Object.keys(data));
      console.log("📦 Items count:", data.items?.length || 0);
      console.log("📦 Total available:", data.total || 0);

      const clothingList = data.items || [];
      setClothingItems(clothingList);

      // 🔥 如果衣物总数超过200，给用户提示
      if (data.total > 200) {
        console.warn(
          "⚠️ Warning: Your wardrobe has more than 200 items, only showing first 200",
        );
        Alert.alert(
          "提示",
          `您的衣橱有 ${data.total} 件衣物，当前仅显示前 200 件。建议使用搜索功能查找特定衣物。`,
          [{ text: "知道了" }],
        );
      }
    } catch (error) {
      if (!mountedRef.current || error.name === "AbortError") {
        return; // 组件已卸载或请求被取消，忽略错误
      }

      console.error("❌ Error fetching clothing items:", error);
      Alert.alert("错误", "获取衣物列表失败");
      setClothingItems([]);
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  };

  const fetchCategories = async (signal) => {
    try {
      // Use cachedFetch which already handles response parsing
      const data = await cachedFetch("/api/categories", { signal });

      if (!mountedRef.current) {
        console.log("🚫 Component unmounted, cancelling categories request");
        return;
      }

      setCategories(data.categories || []);
    } catch (error) {
      if (!mountedRef.current || error.name === "AbortError") {
        return;
      }

      console.error("Error fetching categories:", error);
      setCategories([]);
    }
  };

  const toggleClothing = (clothingId) => {
    setSelectedClothing((prev) =>
      prev.includes(clothingId)
        ? prev.filter((id) => id !== clothingId)
        : [...prev, clothingId],
    );
  };

  const handleConfirmSelection = () => {
    console.log("🔘 [Wardrobe-Selection] handleConfirmSelection called");
    console.log(
      "🔘 [Wardrobe-Selection] selectedClothing IDs:",
      selectedClothing,
    );
    console.log(
      "🔘 [Wardrobe-Selection] clothingItems available:",
      clothingItems.length,
    );

    // 🔥 修复：获取完整的衣物对象，而不是只传递ID
    const selectedClothingObjects = clothingItems.filter((item) =>
      selectedClothing.includes(item.id),
    );

    console.log(
      "✅ [Wardrobe-Selection] Filtered objects:",
      selectedClothingObjects.length,
    );
    console.log(
      "📊 [Wardrobe-Selection] Selected objects:",
      JSON.stringify(selectedClothingObjects, null, 2),
    );

    // 验证数据完整性
    if (selectedClothingObjects.length === 0) {
      console.error("❌ [Wardrobe-Selection] No clothing objects found");
      Alert.alert("提示", "未找到选中的衣物数据，请重新选择");
      return;
    }

    if (selectedClothingObjects.length !== selectedClothing.length) {
      console.warn("⚠️ [Wardrobe-Selection] Mismatch:", {
        selectedIds: selectedClothing.length,
        foundObjects: selectedClothingObjects.length,
      });
    }

    // 验证数据字段完整性
    const hasRequiredFields = selectedClothingObjects.every(
      (item) =>
        item.id && item.name && (item.image_url || item.processed_image_url),
    );

    if (!hasRequiredFields) {
      console.error(
        "⚠️ [Wardrobe-Selection] Incomplete data:",
        selectedClothingObjects,
      );
      Alert.alert("警告", "部分衣物数据不完整，可能影响试衣效果");
    }

    // 检查全局回调是否存在
    if (typeof global.onClothingSelected !== "function") {
      console.error(
        "❌ [Wardrobe-Selection] global.onClothingSelected is not a function",
      );
      console.error(
        "❌ [Wardrobe-Selection] Type:",
        typeof global.onClothingSelected,
      );
      Alert.alert("错误", "试衣功能初始化失败，请重新打开应用");
      return;
    }

    console.log("🎯 [Wardrobe-Selection] Calling global.onClothingSelected");

    try {
      // 调用全局回调传递完整对象
      global.onClothingSelected(selectedClothingObjects);
      console.log(
        "✅ [Wardrobe-Selection] global.onClothingSelected called successfully",
      );

      // 显示成功提示
      Alert.alert(
        "选择成功",
        `已选择 ${selectedClothingObjects.length} 件衣物，正在返回试衣页面...`,
        [{ text: "确定" }],
        { cancelable: false },
      );

      // 延迟跳转，让用户看到提示
      setTimeout(() => {
        console.log("🚀 [Wardrobe-Selection] Navigating back to try-on");
        router.push("/(tabs)/try-on");
      }, 500);
    } catch (error) {
      console.error("❌ [Wardrobe-Selection] Error calling callback:", error);
      Alert.alert("错误", `传递数据时出错: ${error.message}`);
    }
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find((cat) => cat.id === categoryId);
    return category ? category.name : "未分类";
  };

  // 处理搜索 - 同时支持服务端搜索和本地搜索
  const handleSearch = useCallback(
    (query) => {
      // 更新本地搜索
      setLocalSearchQuery(query);

      // 如果查询长度大于2，启动服务端搜索
      if (query.trim().length > 2) {
        handleSearchChange(query);
      } else {
        handleSearchChange(""); // 清空服务端搜索
      }
    },
    [setLocalSearchQuery, handleSearchChange],
  );

  // 决定显示哪些数据
  const getDisplayItems = () => {
    // 🔥 修复：服务端搜索优先级最高
    if (hasSearchQuery && searchResults.length > 0) {
      console.log("✅ Using server search results:", searchResults.length);
      return {
        items: searchResults,
        count: searchResultCount,
        type: "server_search",
      };
    }

    // 🔥 本地搜索次之
    if (isLocalFiltering && localFilteredItems.length > 0) {
      console.log(
        "✅ Using local filtered results:",
        localFilteredItems.length,
      );
      return {
        items: localFilteredItems,
        count: localResultCount,
        type: "local_search",
      };
    }

    // 🔥 如果有搜索查询但没有结果，返回空数组
    if (hasSearchQuery || localSearchQuery) {
      console.log("⚠️ Search query exists but no results");
      return {
        items: [],
        count: 0,
        type: "empty_search",
      };
    }

    // 🔥 最后才显示全部数据
    console.log("✅ Using all items:", clothingItems.length);
    return {
      items: clothingItems,
      count: clothingItems.length,
      type: "all",
    };
  };

  const {
    items: displayItems,
    count: displayCount,
    type: displayType,
  } = getDisplayItems();

  // 🔥 修复：按固定顺序分组，包含空类别
  const groupedClothingItems = {};

  // 1. 首先初始化所有类别（包括空的）
  CATEGORY_ORDER.forEach((categoryName) => {
    groupedClothingItems[categoryName] = [];
  });

  // 2. 将衣物分配到对应类别
  displayItems.forEach((item) => {
    const categoryName = getCategoryName(item.category_id);
    if (groupedClothingItems[categoryName] !== undefined) {
      groupedClothingItems[categoryName].push(item);
    } else {
      // 如果是未知类别，放到"未分类"
      groupedClothingItems["未分类"].push(item);
    }
  });

  // 当前搜索查询（本地搜索或服务端搜索）
  const currentSearchQuery = localSearchQuery || searchQuery;
  const currentSearchCount =
    displayType === "server_search"
      ? searchResultCount
      : displayType === "local_search"
        ? localResultCount
        : null;

  const renderClothingItem = (item) => {
    const isSelected = selectedClothing.includes(item.id);
    return (
      <TouchableOpacity
        key={item.id}
        style={{
          width: 120,
          marginRight: 12,
          backgroundColor: "#FFFFFF",
          borderRadius: 12,
          padding: 8,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 6,
          elevation: 3,
          borderWidth: isSelected ? 2 : 1,
          borderColor: isSelected ? "#3B82F6" : "#E5E7EB",
        }}
        onPress={() => toggleClothing(item.id)}
      >
        <View style={{ position: "relative" }}>
          <Image
            source={{ uri: item.image_url }}
            style={{
              width: 104,
              height: 104,
              borderRadius: 8,
              backgroundColor: "#F3F4F6",
            }}
            contentFit="cover"
            transition={100}
          />

          {/* 选中状态指示器 */}
          {isSelected && (
            <View
              style={{
                position: "absolute",
                top: 8,
                right: 8,
                backgroundColor: "#3B82F6",
                borderRadius: 12,
                width: 24,
                height: 24,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Check size={14} color="#FFFFFF" strokeWidth={2} />
            </View>
          )}
        </View>

        <View style={{ paddingTop: 8 }}>
          <Text
            style={{
              fontSize: 12,
              fontWeight: "600",
              color: "#111827",
              marginBottom: 2,
            }}
            numberOfLines={2}
          >
            {item.name || "未命名衣物"}
          </Text>

          {item.color && (
            <Text
              style={{
                fontSize: 10,
                color: "#6B7280",
                marginBottom: 1,
              }}
              numberOfLines={1}
            >
              {item.color}
            </Text>
          )}

          {item.brand && (
            <Text
              style={{
                fontSize: 9,
                color: "#9CA3AF",
              }}
              numberOfLines={1}
            >
              {item.brand}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderCategorySection = (categoryName, items) => {
    const selectedInCategory = items.filter((item) =>
      selectedClothing.includes(item.id),
    ).length;

    return (
      <View key={categoryName} style={{ marginBottom: 32 }}>
        {/* 类别标题 */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
            paddingHorizontal: 4,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Package size={18} color="#6B7280" />
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: "#111827",
                marginLeft: 8,
              }}
            >
              {categoryName}
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: "#9CA3AF",
                marginLeft: 8,
              }}
            >
              ({items.length}件)
            </Text>
          </View>

          {/* 显示该类别选中的数量 */}
          {selectedInCategory > 0 && (
            <View
              style={{
                backgroundColor: "#EBF4FF",
                borderRadius: 12,
                paddingHorizontal: 8,
                paddingVertical: 4,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  color: "#1E40AF",
                  fontWeight: "600",
                }}
              >
                已选 {selectedInCategory}
              </Text>
            </View>
          )}
        </View>

        {/* 🔥 空类别提示或衣物列表 */}
        {items.length === 0 ? (
          <View
            style={{
              backgroundColor: "#F9FAFB",
              borderRadius: 8,
              padding: 20,
              alignItems: "center",
            }}
          >
            <Text
              style={{
                fontSize: 13,
                color: "#9CA3AF",
                textAlign: "center",
              }}
            >
              该类别暂无衣物
            </Text>
          </View>
        ) : (
          <View style={{ paddingLeft: 4 }}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              decelerationRate="fast"
              snapToInterval={132} // 120 (card width) + 12 (margin)
              snapToAlignment="start"
              bounces={true}
              scrollEventThrottle={16}
              contentContainerStyle={{
                paddingLeft: 0,
                paddingRight: 24,
              }}
              style={{
                flexGrow: 0,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "stretch" }}>
                {items.map(renderClothingItem)}
              </View>
            </ScrollView>

            {/* 滚动提示指示器 */}
            {items.length > 2 && (
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "center",
                  marginTop: 12,
                  opacity: 0.6,
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    color: "#9CA3AF",
                    fontWeight: "500",
                    textAlign: "center",
                  }}
                >
                  ← 滑动查看更多 ({items.length}件) →
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: "#F9FAFB" }}
        enabled={false}
      >
        <StatusBar style="dark" />
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text
            style={{
              marginTop: 16,
              fontSize: 16,
              color: "#6B7280",
            }}
          >
            加载衣物中...
          </Text>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#F9FAFB" }}
      behavior="height"
      enabled={false} // 禁用自动键盘避让
    >
      <StatusBar style="dark" />

      {/* Header */}
      <View
        style={{
          backgroundColor: "#FFFFFF",
          paddingTop: insets.top + 16,
          paddingBottom: 16,
          paddingHorizontal: 20,
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              padding: 8,
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.15,
              shadowRadius: 8,
              elevation: 4,
            }}
          >
            <ArrowLeft size={20} color="#374151" />
          </TouchableOpacity>

          <View style={{ flex: 1, alignItems: "center" }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <ShoppingBag size={20} color="#3B82F6" />
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "600",
                  color: "#111827",
                  marginLeft: 8,
                }}
              >
                选择服装
              </Text>
            </View>
          </View>

          <View style={{ width: 40 }} />
        </View>

        {/* 选择状态 */}
        {selectedClothing.length > 0 && (
          <View
            style={{
              backgroundColor: "#EBF4FF",
              borderRadius: 8,
              paddingVertical: 8,
              paddingHorizontal: 12,
              marginTop: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text
              style={{
                fontSize: 14,
                color: "#1E40AF",
                fontWeight: "500",
              }}
            >
              已选择 {selectedClothing.length} 件衣物
            </Text>
            <TouchableOpacity
              onPress={() => setSelectedClothing([])}
              style={{
                padding: 4,
              }}
            >
              <X size={16} color="#1E40AF" />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* 搜索框 */}
      <SearchBar
        onSearchChange={handleSearch}
        placeholder="搜索衣物进行试衣..."
        searchResultCount={currentSearchCount}
      />

      {/* Content */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingVertical: 0,
          paddingBottom: 100,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled" // 重要：处理键盘点击行为
        keyboardDismissMode="on-drag" // 滑动时收起键盘
      >
        {Object.keys(groupedClothingItems).length === 0 ? (
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 60,
            }}
          >
            <Package size={48} color="#D1D5DB" />
            <Text
              style={{
                fontSize: 18,
                color: "#6B7280",
                marginTop: 16,
                marginBottom: 8,
              }}
            >
              {currentSearchQuery
                ? `没有找到"${currentSearchQuery}"相关的衣物`
                : "衣橱还没有衣物"}
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: "#9CA3AF",
                textAlign: "center",
                lineHeight: 20,
              }}
            >
              {currentSearchQuery
                ? "尝试更换搜索关键词，或检查衣物信息是否完整"
                : "请先到衣橱页面添加衣物\n才能使用虚拟试衣功能"}
            </Text>
          </View>
        ) : (
          // 🔥 修复：按CATEGORY_ORDER顺序显示，而不是Object.entries随机顺序
          CATEGORY_ORDER.map((categoryName) =>
            renderCategorySection(
              categoryName,
              groupedClothingItems[categoryName] || [],
            ),
          )
        )}
      </ScrollView>

      {/* 确认按钮 */}
      {selectedClothing.length > 0 && (
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: "#FFFFFF",
            paddingTop: 16,
            paddingBottom: insets.bottom + 16,
            paddingHorizontal: 20,
            borderTopWidth: 1,
            borderTopColor: "#E5E7EB",
          }}
        >
          <TouchableOpacity
            style={{
              backgroundColor: "#3B82F6",
              borderRadius: 12,
              paddingVertical: 16,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
            }}
            onPress={handleConfirmSelection}
          >
            <Check size={20} color="#FFFFFF" />
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#FFFFFF",
                marginLeft: 8,
              }}
            >
              确认选择 ({selectedClothing.length}件)
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
