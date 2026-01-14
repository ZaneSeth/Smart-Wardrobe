import React, { useState, useEffect, useRef } from "react";
import { View, Modal, ScrollView, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ModalHeader } from "./ClothingItemDetailModal/ModalHeader";
import { FavoriteSelector } from "./ClothingItemDetailModal/FavoriteSelector";
import { ImageSection } from "./ClothingItemDetailModal/ImageSection";
import { ItemDetails } from "./ClothingItemDetailModal/ItemDetails";
import { useFavorites } from "./ClothingItemDetailModal/useFavorites";
import {
  getDisplayImageUrl,
  hasProcessedImage as checkProcessedImage,
} from "./ClothingItemDetailModal/utils";

export default function ClothingItemDetailModal({
  visible,
  onClose,
  item,
  onAddToFavorites = null,
  showFavoriteButton = true,
  onFavoritesUpdated = null,
  onItemUpdated = null,
  onRequestEdit = null, // 🔥 新增：请求编辑的回调（由父组件管理编辑模态框）
  hideCategory = false, // 🔥 新增：是否隐藏分类信息（收藏页面使用）
}) {
  const insets = useSafeAreaInsets();

  // 🔥 新增：组件挂载状态追踪
  const isMountedRef = useRef(true);

  // 🔥 修复：使用 null 初始化，避免使用可能为 null 的 item
  const [currentItem, setCurrentItem] = useState(null);

  // 🔥 修复1：当模态框打开且有有效 item 时，更新 currentItem
  useEffect(() => {
    if (visible && item) {
      console.log("📝 ClothingItemDetailModal: Updating currentItem", {
        id: item.id,
        name: item.name,
      });
      setCurrentItem(item);
    }
  }, [visible, item?.id]);

  // 🔥 修复3：当模态框关闭时清理状态
  useEffect(() => {
    if (!visible) {
      // 🔥 新增：重置收藏选择器状态
      setShowFavoriteSelector(false);

      // 延迟清空 currentItem，等待关闭动画完成（350ms）
      const timer = setTimeout(() => {
        if (isMountedRef.current) {
          console.log("🧹 Cleaning up currentItem after modal close");
          setCurrentItem(null);
        }
      }, 350);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  // 🔥 修复2：组件卸载时清理
  useEffect(() => {
    return () => {
      console.log("🔴 ClothingItemDetailModal unmounting - cleanup");
      isMountedRef.current = false;
    };
  }, []);

  const {
    addingToFavorites,
    showFavoriteSelector,
    setShowFavoriteSelector,
    selectedCategory,
    setSelectedCategory,
    selectedSeason,
    setSelectedSeason,
    handleAddToFavorites,
    handleInternalAddToFavorites,
  } = useFavorites(currentItem, onAddToFavorites, onFavoritesUpdated);

  // 处理图片更新（抠图完成后）
  const handleImageUpdated = (updatedItem) => {
    console.log("🔄 Updating item after background removal:", updatedItem.id);
    setCurrentItem(updatedItem);

    // 通知父组件更新
    if (onItemUpdated) {
      onItemUpdated(updatedItem);
    }
  };

  // 🔥 修复1：处理打开编辑 - 关闭详情模态框并通知父组件打开编辑模态框
  const handleOpenEdit = () => {
    if (!currentItem) {
      console.warn("⚠️ [EDIT] Cannot open edit modal: currentItem is null");
      Alert.alert("错误", "无法编辑，请重新打开详情");
      return;
    }

    if (!onRequestEdit) {
      console.warn("⚠️ [EDIT] No onRequestEdit callback provided");
      Alert.alert("提示", "编辑功能暂不可用");
      return;
    }

    console.log(
      "🔵 [EDIT] Closing detail modal and requesting edit for item:",
      {
        id: currentItem.id,
        name: currentItem.name,
      },
    );

    // 保存要编辑的项目（深拷贝，避免引用问题）
    const itemToEdit = { ...currentItem };

    // 先关闭当前详情模态框
    onClose();

    // 延迟通知父组件打开编辑模态框，等待关闭动画完成
    setTimeout(() => {
      if (isMountedRef.current) {
        console.log("✅ [EDIT] Requesting parent to open edit modal");
        onRequestEdit(itemToEdit);
      }
    }, 350);
  };

  // 🔥 添加调试日志
  console.log("📊 ClothingItemDetailModal render:", {
    visible: visible,
    hasItem: !!item,
    hasCurrentItem: !!currentItem,
    itemId: item?.id,
    currentItemId: currentItem?.id,
    isMounted: isMountedRef.current,
  });

  // 🔥 修复：只在模态框可见且没有数据时才警告并返回 null
  if (!currentItem && visible) {
    console.warn(
      "⚠️ ClothingItemDetailModal: currentItem is null while visible",
    );
    return null;
  }

  // 🔥 如果模态框不可见或没有数据，渲染空的 Modal（避免警告）
  if (!currentItem) {
    return <Modal visible={false} />;
  }

  const displayImageUrl = getDisplayImageUrl(currentItem);
  const hasProcessedImage = checkProcessedImage(currentItem);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View
        style={{ flex: 1, backgroundColor: "#F9FAFB" }}
        pointerEvents="box-none"
      >
        {/* Header - 🔥 确保可点击 */}
        <View pointerEvents="auto" style={{ zIndex: 1000, elevation: 5 }}>
          <ModalHeader
            insets={insets}
            onClose={onClose}
            itemName={currentItem.name}
            showFavoriteButton={showFavoriteButton}
            addingToFavorites={addingToFavorites}
            onAddToFavorites={handleAddToFavorites}
            onEdit={handleOpenEdit}
            showEditButton={!!onRequestEdit}
          />
        </View>

        {/* 收藏选择器 */}
        {showFavoriteSelector && (
          <FavoriteSelector
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            selectedSeason={selectedSeason}
            setSelectedSeason={setSelectedSeason}
            onCancel={() => setShowFavoriteSelector(false)}
            onConfirm={handleInternalAddToFavorites}
            addingToFavorites={addingToFavorites}
          />
        )}

        {/* Content */}
        {!showFavoriteSelector && (
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 20,
              paddingBottom: insets.bottom + 20,
            }}
            showsVerticalScrollIndicator={false}
            scrollEnabled={true}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled={false}
          >
            {/* Image Section */}
            <ImageSection
              item={currentItem}
              displayImageUrl={displayImageUrl}
              hasProcessedImage={hasProcessedImage}
              onImageUpdated={handleImageUpdated}
            />

            {/* Details Section */}
            <ItemDetails
              item={currentItem}
              hasProcessedImage={hasProcessedImage}
              hideCategory={hideCategory}
            />
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}
