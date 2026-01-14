import React, { useState, useEffect, useRef } from "react";
import { View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useFocusEffect } from "@react-navigation/native";
import SideMenu from "@/components/SideMenu";
import { TryOnHeader } from "@/components/TryOn/TryOnHeader";
import { UserPhotoGuide } from "@/components/TryOn/UserPhotoGuide";
import {
  UserPhotoDisplay,
  ChangePhotoButton,
} from "@/components/TryOn/UserPhotoDisplay";
import { ClothingSelectionButton } from "@/components/TryOn/ClothingSelectionButton";
import { ClothingSelectionOptions } from "@/components/TryOn/ClothingSelectionOptions";
import { UrlInputPanel } from "@/components/TryOn/UrlInputPanel";
import { TryOnButton } from "@/components/TryOn/TryOnButton";
import { useTryOnData } from "@/utils/tryOn/useTryOnData";
import { usePhotoActions } from "@/utils/tryOn/usePhotoActions";
import { useClothingSelection } from "@/utils/tryOn/useClothingSelection";

export default function TryOnScreen() {
  const insets = useSafeAreaInsets();
  const [menuVisible, setMenuVisible] = useState(false);

  const {
    userPhoto,
    selectedClothing,
    saveUserPhoto,
    clearUserPhoto,
    setSelectedClothing,
    clearSelectedClothing,
  } = useTryOnData();

  // 🔥 使用 ref 来保持 setSelectedClothing 的最新引用
  const setSelectedClothingRef = useRef(setSelectedClothing);

  // 🔥 每次 setSelectedClothing 更新时，更新 ref
  useEffect(() => {
    setSelectedClothingRef.current = setSelectedClothing;
  }, [setSelectedClothing]);

  // 🔥 安全获取选中衣物数量
  const selectedClothingCount = selectedClothing?.length || 0;

  // 添加渲染监控
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🎬 [Try-On] Screen rendering");
  console.log("📊 [Try-On] Current state:", {
    hasUserPhoto: !!userPhoto,
    userPhotoType: typeof userPhoto,
    selectedClothingType: typeof selectedClothing,
    selectedClothingIsArray: Array.isArray(selectedClothing),
    selectedClothingCount,
    selectedClothingData: selectedClothing,
  });

  if (selectedClothing && selectedClothingCount > 0) {
    console.log("👕 [Try-On] Selected clothing details:");
    selectedClothing.forEach((item, index) => {
      console.log(`  ${index + 1}. ${item.name} (ID: ${item.id})`);
    });
  }
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  const { takePhotoWithCamera, pickUserPhoto, uploading } =
    usePhotoActions(saveUserPhoto);

  const {
    showClothingSelection,
    setShowClothingSelection,
    urlInputVisible,
    setUrlInputVisible,
    urlInput,
    setUrlInput,
    uploadingFromUrl,
    takeClothingPhoto,
    pickClothingFromLibrary,
    pasteFromClipboard,
    importFromUrl,
    selectFromWardrobe,
  } = useClothingSelection();

  // 🔥 设置全局回调函数 - 使用 ref 确保始终使用最新的函数
  useEffect(() => {
    console.log("🔧 [Try-On] Setting up global.onClothingSelected callback");

    // 🔥 使用 ref 来访问最新的 setSelectedClothing 函数
    global.onClothingSelected = (newSelectedClothing) => {
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("🎯 [Try-On] global.onClothingSelected TRIGGERED!");
      console.log(
        "📦 [Try-On] Received data type:",
        typeof newSelectedClothing,
      );
      console.log("📦 [Try-On] Is array:", Array.isArray(newSelectedClothing));
      console.log("📦 [Try-On] Data length:", newSelectedClothing?.length);

      if (
        Array.isArray(newSelectedClothing) &&
        newSelectedClothing.length > 0
      ) {
        console.log("📦 [Try-On] First item sample:", {
          id: newSelectedClothing[0].id,
          name: newSelectedClothing[0].name,
          category_id: newSelectedClothing[0].category_id,
          hasImageUrl: !!newSelectedClothing[0].image_url,
          hasProcessedImageUrl: !!newSelectedClothing[0].processed_image_url,
        });

        console.log(
          "✅ [Try-On] About to call setSelectedClothing with",
          newSelectedClothing.length,
          "items",
        );

        // 🔥 使用 ref 来调用最新的函数
        if (setSelectedClothingRef.current) {
          setSelectedClothingRef.current(newSelectedClothing);
          console.log("✅ [Try-On] setSelectedClothing called successfully");
        } else {
          console.error("❌ [Try-On] setSelectedClothing ref is null!");
        }
      } else {
        console.warn(
          "⚠️ [Try-On] Received invalid or empty data:",
          newSelectedClothing,
        );
      }
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    };

    console.log("✅ [Try-On] global.onClothingSelected is now defined");

    // 🔥 不要在组件卸载时清除回调，让它持久存在
    // return () => {
    //   console.log("🧹 [Try-On] Cleaning up global.onClothingSelected");
    //   global.onClothingSelected = null;
    // };
  }, []); // 🔥 空依赖数组，只在组件挂载时设置一次

  // 当页面聚焦时刷新选择状态
  useFocusEffect(
    React.useCallback(() => {
      console.log("👀 [Try-On] Page focused");
      console.log("👀 [Try-On] Current clothing count:", selectedClothingCount);
      console.log("👀 [Try-On] Current clothing data:", selectedClothing);

      // 页面聚焦时可以做一些操作，比如重置选择状态
      return () => {
        // 页面失焦时的清理工作
        console.log("👋 [Try-On] Page unfocused");
      };
    }, [selectedClothing, selectedClothingCount]),
  );

  const handleSelectFromWardrobe = () => {
    console.log(
      "🛍️ [Try-On] Opening wardrobe selection with current:",
      selectedClothingCount,
    );
    console.log("📦 [Try-On] Current clothing data:", selectedClothing);
    setShowClothingSelection(false);
    // 🔥 修复：传递完整的衣物对象数组（确保是数组）
    selectFromWardrobe(selectedClothing || []);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <StatusBar style="dark" />

      <TryOnHeader
        insets={insets}
        onMenuPress={() => setMenuVisible(true)}
        changePhotoButton={
          userPhoto ? <ChangePhotoButton onPress={clearUserPhoto} /> : null
        }
      />

      {/* 使用固定布局，不滚动 */}
      <View
        style={{
          flex: 1,
          paddingHorizontal: 20,
          paddingTop: 10,
          paddingBottom: 30,
        }}
      >
        {/* User Photo Section - 使用flex占满剩余空间 */}
        <View style={{ flex: 1 }}>
          {!userPhoto ? (
            <UserPhotoGuide
              onTakePhoto={takePhotoWithCamera}
              onPickPhoto={pickUserPhoto}
              uploading={uploading}
            />
          ) : (
            <UserPhotoDisplay
              userPhoto={userPhoto}
              onChangePhoto={clearUserPhoto}
            />
          )}
        </View>

        {/* Clothing Selection Options - 显示在照片上方浮层 */}
        {userPhoto && showClothingSelection && !urlInputVisible && (
          <View style={{ position: "absolute", top: 20, left: 20, right: 20 }}>
            <ClothingSelectionOptions
              onClose={() => setShowClothingSelection(false)}
              onSelectFromWardrobe={handleSelectFromWardrobe}
              onTakePhoto={takeClothingPhoto}
              onPickFromLibrary={pickClothingFromLibrary}
              onShowUrlInput={() => {
                setUrlInputVisible(true);
                setShowClothingSelection(false);
              }}
              onPasteFromClipboard={pasteFromClipboard}
            />
          </View>
        )}

        {/* URL Input Panel - 显示在照片上方浮层 */}
        {userPhoto && urlInputVisible && (
          <View style={{ position: "absolute", top: 20, left: 20, right: 20 }}>
            <UrlInputPanel
              urlInput={urlInput}
              onChangeText={setUrlInput}
              onImport={importFromUrl}
              onBack={() => {
                setUrlInputVisible(false);
                setUrlInput("");
                setShowClothingSelection(true);
              }}
              uploading={uploadingFromUrl}
            />
          </View>
        )}
      </View>

      {/* 底部按钮区域 - 两个按钮在一行,居中显示,位置在Tab栏和图片之间 */}
      {!showClothingSelection && !urlInputVisible && (
        <Animated.View
          entering={FadeInDown.delay(200)}
          style={{
            position: "absolute",
            bottom: insets.bottom + 70,
            left: 0,
            right: 0,
            paddingHorizontal: 60,
          }}
        >
          <View style={{ flexDirection: "row", gap: 12 }}>
            {/* 选择服装按钮 - 🔥 修改为直接跳转到衣橱选择 */}
            <View style={{ flex: 1 }}>
              <ClothingSelectionButton
                onPress={() => {
                  console.log(
                    "🛍️ [Try-On] Direct navigation to wardrobe selection",
                  );
                  selectFromWardrobe(selectedClothing || []);
                }}
                selectedCount={selectedClothingCount}
                disabled={!userPhoto}
              />
            </View>

            {/* 试衣按钮 */}
            <View style={{ flex: 1 }}>
              <TryOnButton
                userPhoto={userPhoto}
                selectedClothing={selectedClothing || []}
                insets={insets}
                onClearSelection={clearSelectedClothing}
              />
            </View>
          </View>
        </Animated.View>
      )}

      {/* Side Menu */}
      <SideMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
    </View>
  );
}
