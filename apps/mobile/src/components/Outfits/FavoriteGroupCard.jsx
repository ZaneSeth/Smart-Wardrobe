import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  Dimensions,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import Animated, { FadeInDown } from "react-native-reanimated";
import { X, Check, Star } from "lucide-react-native";
import { getCategoryColor } from "@/utils/wardrobe/colorUtils";
import { OUTFIT_CATEGORIES } from "./constants";
import ClothingItemDetailModal from "@/components/ClothingItemDetailModal";

const { width: screenWidth } = Dimensions.get("window");

export function FavoriteGroupCard({
  group,
  index,
  onItemPress,
  // 新增选择模式相关props
  selectionMode = false,
  isSelected = false,
  onSelectionToggle,
}) {
  const [detailVisible, setDetailVisible] = useState(false);

  // 🔥 新增：单品收藏详情模态状态
  const [individualDetailVisible, setIndividualDetailVisible] = useState(false);

  // 新增：星级评价状态
  const [rating, setRating] = useState(0);
  const [isLoadingRating, setIsLoadingRating] = useState(false);
  const [isSavingRating, setIsSavingRating] = useState(false);

  // 新增：管理衣物详情模态的状态
  const [selectedItem, setSelectedItem] = useState(null);
  const [itemDetailVisible, setItemDetailVisible] = useState(false);

  // 新增：加载评价数据
  useEffect(() => {
    const loadRating = async () => {
      if (!group || group.is_individual || !group.group_id) {
        return;
      }

      setIsLoadingRating(true);
      try {
        const response = await fetch(
          `/api/favorites/rating?group_id=${encodeURIComponent(group.group_id)}&category_type=${encodeURIComponent(group.category_type)}`,
        );

        if (response.ok) {
          const data = await response.json();
          setRating(data.rating || 0);
        } else {
          console.warn("Failed to load rating:", await response.text());
        }
      } catch (error) {
        console.error("Error loading rating:", error);
      } finally {
        setIsLoadingRating(false);
      }
    };

    loadRating();
  }, [group?.group_id, group?.category_type, group?.is_individual]);

  // 新增：保存评价到数据库
  const saveRating = async (newRating) => {
    if (!group || group.is_individual || !group.group_id) {
      return;
    }

    setIsSavingRating(true);
    try {
      const response = await fetch("/api/favorites/rating", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          group_id: group.group_id,
          category_type: group.category_type,
          rating: newRating,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Rating saved successfully:", data.message);
        Alert.alert(
          "保存成功",
          newRating === 0
            ? "评价已清除"
            : `评价已保存：${newRating === 1 ? "好！" : newRating === 2 ? "很好！" : "非常好！"}`,
          [{ text: "确定", style: "default" }],
        );
      } else {
        const errorData = await response.json();
        console.error("❌ Failed to save rating:", errorData.error);
        const previousRating = rating;
        setRating(previousRating);
        Alert.alert("保存失败", "评价保存失败，请稍后重试", [
          { text: "确定", style: "default" },
        ]);
      }
    } catch (error) {
      console.error("❌ Error saving rating:", error);
      const previousRating = rating;
      setRating(previousRating);
      Alert.alert("网络错误", "网络连接失败，评价未保存", [
        { text: "确定", style: "default" },
      ]);
    } finally {
      setIsSavingRating(false);
    }
  };

  if (!group || (!group.group_id && !group.is_individual)) {
    return null;
  }

  // 处理卡片点击
  const handleCardPress = () => {
    if (selectionMode) {
      onSelectionToggle && onSelectionToggle(group);
    } else {
      if (group.is_individual) {
        // 🔥 修改：打开单品详情模态（第一层：大图+评级）
        setIndividualDetailVisible(true);
      } else {
        setDetailVisible(true);
      }
    }
  };

  // 新增：处理星级点击
  const handleStarPress = async (starIndex) => {
    if (isSavingRating) {
      return;
    }

    const newRating = starIndex === rating ? 0 : starIndex;
    setRating(newRating);
    await saveRating(newRating);
  };

  // 新增：渲染卡片上的星级显示（只显示，不可交互）
  const renderCardRating = () => {
    return (
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
          marginTop: 4,
          marginBottom: 6,
          gap: 2,
        }}
      >
        {[1, 2, 3].map((starIndex) => (
          <Star
            key={starIndex}
            size={12}
            color={starIndex <= rating ? "#F59E0B" : "#D1D5DB"}
            fill={starIndex <= rating ? "#F59E0B" : "transparent"}
            strokeWidth={starIndex <= rating ? 1 : 1.5}
          />
        ))}
      </View>
    );
  };

  // 新增：渲染星级评价组件
  const renderStarRating = () => {
    return (
      <View
        style={{
          backgroundColor: "#FFFFFF",
          marginHorizontal: 20,
          marginVertical: 16,
          borderRadius: 12,
          padding: 16,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 6,
          elevation: 3,
          borderWidth: 1,
          borderColor: "#E5E7EB",
        }}
      >
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: "#111827",
            textAlign: "center",
            marginBottom: 12,
          }}
        >
          搭配评价
        </Text>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            gap: 12,
          }}
        >
          {[1, 2, 3].map((starIndex) => (
            <TouchableOpacity
              key={starIndex}
              onPress={() => handleStarPress(starIndex)}
              disabled={isSavingRating}
              style={{
                padding: 8,
                borderRadius: 20,
                backgroundColor: starIndex <= rating ? "#FEF3C7" : "#F9FAFB",
                borderWidth: 1,
                borderColor: starIndex <= rating ? "#F59E0B" : "#E5E7EB",
                opacity: isSavingRating ? 0.6 : 1,
              }}
              activeOpacity={0.7}
            >
              <Star
                size={24}
                color={starIndex <= rating ? "#F59E0B" : "#9CA3AF"}
                fill={starIndex <= rating ? "#F59E0B" : "transparent"}
              />
            </TouchableOpacity>
          ))}
        </View>

        {isSavingRating && (
          <Text
            style={{
              fontSize: 12,
              color: "#6B7280",
              textAlign: "center",
              marginTop: 8,
            }}
          >
            正在保存...
          </Text>
        )}

        {!isSavingRating && rating > 0 && (
          <Text
            style={{
              fontSize: 14,
              color: "#6B7280",
              textAlign: "center",
              marginTop: 8,
            }}
          >
            {rating === 1 && "好！"}
            {rating === 2 && "很好！"}
            {rating === 3 && "非常好！"}
          </Text>
        )}
      </View>
    );
  };

  // 新增：处理组合详情中的衣物点击
  const handleItemPressInDetail = (item) => {
    console.log("🔍 Opening item detail from group:", {
      item_id: item.id,
      item_name: item.name,
    });

    setSelectedItem(item);
    setItemDetailVisible(true);
  };

  // 新增：处理衣物详情关闭
  const handleItemDetailClose = () => {
    console.log("🔍 Closing item detail");
    setItemDetailVisible(false);
    setSelectedItem(null);
  };

  // 🔥 新增：从单品详情模态打开完整详情
  const handleOpenFullDetail = () => {
    console.log("🔍 Opening full detail from individual modal");
    setSelectedItem(group);
    setItemDetailVisible(true);
  };

  // 🔥 新增：关闭完整详情
  const handleCloseFullDetail = () => {
    console.log("🔍 Closing full detail");
    setItemDetailVisible(false);
    setSelectedItem(null);
  };

  // 🔥 新增：处理衣物更新（抠图完成后等）
  const handleItemUpdated = (updatedItem) => {
    console.log("🔄 [FAVORITE_GROUP] Item updated:", updatedItem.id);

    if (group.items) {
      const itemIndex = group.items.findIndex(
        (item) => item.id === updatedItem.id,
      );
      if (itemIndex !== -1) {
        group.items[itemIndex] = updatedItem;
      }
    }

    if (selectedItem && selectedItem.id === updatedItem.id) {
      setSelectedItem(updatedItem);
    }
  };

  // 处理单独收藏项目
  if (group.is_individual) {
    const category = OUTFIT_CATEGORIES.find(
      (cat) => cat.id === group.category_type,
    );
    const [categoryColor] = getCategoryColor(group.category_type, index);

    return (
      <Animated.View
        entering={FadeInDown.delay(index * 50)}
        style={{
          marginRight: 12,
          width: 120,
        }}
      >
        <TouchableOpacity
          style={{
            width: "100%",
            backgroundColor: "#FFFFFF",
            borderRadius: 12,
            padding: 8,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 6,
            elevation: 3,
            borderWidth: isSelected ? 3 : 1,
            borderColor: isSelected ? "#3B82F6" : "#E5E7EB",
            opacity: selectionMode && !isSelected ? 0.6 : 1,
          }}
          onPress={handleCardPress}
          activeOpacity={0.7}
        >
          {selectionMode && (
            <View
              style={{
                position: "absolute",
                top: 4,
                left: 4,
                zIndex: 10,
                backgroundColor: isSelected ? "#3B82F6" : "rgba(0,0,0,0.3)",
                borderRadius: 12,
                padding: 4,
              }}
            >
              {isSelected ? (
                <Check size={16} color="#FFFFFF" />
              ) : (
                <View
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 8,
                    backgroundColor: "transparent",
                    borderWidth: 2,
                    borderColor: "#FFFFFF",
                  }}
                />
              )}
            </View>
          )}

          <View
            style={{
              height: 100,
              borderRadius: 8,
              overflow: "hidden",
              backgroundColor: "#F3F4F6",
              marginBottom: 8,
            }}
          >
            {group.image_url ? (
              <Image
                source={{ uri: group.image_url }}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
                transition={200}
              />
            ) : (
              <View
                style={{
                  width: "100%",
                  height: "100%",
                  backgroundColor: categoryColor + "30",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 24, opacity: 0.6 }}>👕</Text>
              </View>
            )}
          </View>

          {renderCardRating()}

          {/* 🔥 修改：移除衣物名称显示，只显示编号 */}
          <View
            style={{
              alignItems: "center",
              marginTop: 4,
            }}
          >
            <View
              style={{
                backgroundColor: categoryColor,
                borderRadius: 10,
                minWidth: 32,
                height: 20,
                justifyContent: "center",
                alignItems: "center",
                paddingHorizontal: 8,
              }}
            >
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 11,
                  fontWeight: "bold",
                }}
              >
                {group.group_name || "N/A"}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* 🔥 新增：单品收藏详情模态（第一层：大图+评级） */}
        {!selectionMode && (
          <Modal
            visible={individualDetailVisible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={() => setIndividualDetailVisible(false)}
          >
            <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
              <View
                style={{
                  backgroundColor: "#FFFFFF",
                  paddingTop: 60,
                  paddingHorizontal: 20,
                  paddingBottom: 16,
                  borderBottomWidth: 1,
                  borderBottomColor: "#E5E7EB",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 20,
                      fontWeight: "bold",
                      color: "#111827",
                    }}
                  >
                    {group.group_name} - {category?.name}收藏
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: "#6B7280",
                      marginTop: 4,
                    }}
                  >
                    {group.name || "未命名"}
                  </Text>
                </View>

                <TouchableOpacity
                  style={{
                    padding: 8,
                    borderRadius: 8,
                    backgroundColor: "#F3F4F6",
                  }}
                  onPress={() => setIndividualDetailVisible(false)}
                >
                  <X size={20} color="#6B7280" />
                </TouchableOpacity>
              </View>

              {renderStarRating()}

              <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{
                  padding: 20,
                  paddingBottom: 34,
                  alignItems: "center",
                }}
                showsVerticalScrollIndicator={false}
              >
                <TouchableOpacity
                  style={{
                    width: screenWidth - 40,
                    aspectRatio: 3 / 4,
                    backgroundColor: "#FFFFFF",
                    borderRadius: 16,
                    overflow: "hidden",
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.15,
                    shadowRadius: 12,
                    elevation: 5,
                    borderWidth: 1,
                    borderColor: "#E5E7EB",
                  }}
                  onPress={handleOpenFullDetail}
                  activeOpacity={0.9}
                >
                  {group.image_url ? (
                    <Image
                      source={{ uri: group.image_url }}
                      style={{ width: "100%", height: "100%" }}
                      contentFit="contain"
                      transition={200}
                    />
                  ) : (
                    <View
                      style={{
                        width: "100%",
                        height: "100%",
                        backgroundColor: categoryColor + "30",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <Text style={{ fontSize: 64, opacity: 0.6 }}>👕</Text>
                    </View>
                  )}
                </TouchableOpacity>

                <Text
                  style={{
                    fontSize: 14,
                    color: "#6B7280",
                    textAlign: "center",
                    marginTop: 16,
                  }}
                >
                  点击图片查看详细信息
                </Text>
              </ScrollView>

              <ClothingItemDetailModal
                visible={itemDetailVisible}
                onClose={handleCloseFullDetail}
                item={selectedItem}
                showFavoriteButton={false}
                onItemUpdated={handleItemUpdated}
                onRequestEdit={null}
                hideCategory={true}
              />
            </View>
          </Modal>
        )}
      </Animated.View>
    );
  }

  // 处理组合
  const category = OUTFIT_CATEGORIES.find(
    (cat) => cat.id === group.category_type,
  );
  const [categoryColor] = getCategoryColor(group.category_type, index);
  const coverItem = group.cover_item || (group.items && group.items[0]);

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 50)}
      style={{
        marginRight: 12,
        width: 120,
      }}
    >
      <TouchableOpacity
        style={{
          width: "100%",
          backgroundColor: "#FFFFFF",
          borderRadius: 12,
          padding: 8,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 6,
          elevation: 3,
          borderWidth: isSelected ? 3 : 1,
          borderColor: isSelected ? "#3B82F6" : "#E5E7EB",
          opacity: selectionMode && !isSelected ? 0.6 : 1,
        }}
        onPress={handleCardPress}
      >
        {selectionMode && (
          <View
            style={{
              position: "absolute",
              top: 4,
              left: 4,
              zIndex: 10,
              backgroundColor: isSelected ? "#3B82F6" : "rgba(0,0,0,0.3)",
              borderRadius: 12,
              padding: 4,
            }}
          >
            {isSelected ? (
              <Check size={16} color="#FFFFFF" />
            ) : (
              <View
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: 8,
                  backgroundColor: "transparent",
                  borderWidth: 2,
                  borderColor: "#FFFFFF",
                }}
              />
            )}
          </View>
        )}

        <View
          style={{
            height: 100,
            borderRadius: 8,
            overflow: "hidden",
            backgroundColor: "#F3F4F6",
            marginBottom: 8,
          }}
        >
          {coverItem?.image_url ? (
            <Image
              source={{ uri: coverItem.image_url }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <View
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: categoryColor + "30",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 24, opacity: 0.6 }}>👕</Text>
            </View>
          )}
        </View>

        {!selectionMode && (
          <View
            style={{
              position: "absolute",
              top: 6,
              right: 6,
              backgroundColor: "rgba(0, 0, 0, 0.7)",
              borderRadius: 8,
              paddingHorizontal: 6,
              paddingVertical: 2,
              minWidth: 24,
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 9,
                fontWeight: "600",
              }}
            >
              {`${group.items?.length || 0}件`}
            </Text>
          </View>
        )}

        {renderCardRating()}

        <View
          style={{
            alignItems: "center",
            marginTop: 4,
          }}
        >
          <View
            style={{
              backgroundColor: categoryColor,
              borderRadius: 10,
              minWidth: 32,
              height: 20,
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 8,
            }}
          >
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 11,
                fontWeight: "bold",
              }}
            >
              {group.group_name || "N/A"}
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      {!selectionMode && (
        <Modal
          visible={detailVisible}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setDetailVisible(false)}
        >
          <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
            <View
              style={{
                backgroundColor: "#FFFFFF",
                paddingTop: 60,
                paddingHorizontal: 20,
                paddingBottom: 16,
                borderBottomWidth: 1,
                borderBottomColor: "#E5E7EB",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 20,
                    fontWeight: "bold",
                    color: "#111827",
                  }}
                >
                  {group.group_name} - {category?.name}收藏组合
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    color: "#6B7280",
                    marginTop: 4,
                  }}
                >
                  {`共 ${group.items?.length || 0} 件衣物`}
                </Text>
              </View>

              <TouchableOpacity
                style={{
                  padding: 8,
                  borderRadius: 8,
                  backgroundColor: "#F3F4F6",
                }}
                onPress={() => setDetailVisible(false)}
              >
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {renderStarRating()}

            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={{
                padding: 20,
                paddingBottom: 34,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                {group.items?.map((item, itemIndex) => (
                  <TouchableOpacity
                    key={`${item.id}-${itemIndex}`}
                    style={{
                      width: (screenWidth - 64) / 2,
                      backgroundColor: "#FFFFFF",
                      borderRadius: 12,
                      padding: 12,
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.1,
                      shadowRadius: 6,
                      elevation: 3,
                      borderWidth: 1,
                      borderColor: "#E5E7EB",
                    }}
                    onPress={() => handleItemPressInDetail(item)}
                  >
                    <View
                      style={{
                        height: 120,
                        borderRadius: 8,
                        overflow: "hidden",
                        backgroundColor: "#F3F4F6",
                        marginBottom: 12,
                      }}
                    >
                      {item.image_url ? (
                        <Image
                          source={{ uri: item.image_url }}
                          style={{ width: "100%", height: "100%" }}
                          contentFit="cover"
                          transition={200}
                        />
                      ) : (
                        <View
                          style={{
                            width: "100%",
                            height: "100%",
                            backgroundColor: categoryColor + "30",
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <Text style={{ fontSize: 32, opacity: 0.6 }}>👕</Text>
                        </View>
                      )}
                    </View>

                    {item.is_group_cover && (
                      <View
                        style={{
                          position: "absolute",
                          top: 8,
                          right: 8,
                          backgroundColor: categoryColor,
                          borderRadius: 10,
                          paddingHorizontal: 6,
                          paddingVertical: 2,
                        }}
                      >
                        <Text
                          style={{
                            color: "#FFFFFF",
                            fontSize: 8,
                            fontWeight: "bold",
                          }}
                        >
                          封面
                        </Text>
                      </View>
                    )}

                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "600",
                        color: "#111827",
                        marginBottom: 4,
                      }}
                      numberOfLines={1}
                    >
                      {item.name || "未命名"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <ClothingItemDetailModal
              visible={itemDetailVisible}
              onClose={handleItemDetailClose}
              item={selectedItem}
              showFavoriteButton={false}
              onItemUpdated={handleItemUpdated}
              onRequestEdit={null}
              hideCategory={true}
            />
          </View>
        </Modal>
      )}
    </Animated.View>
  );
}
