import { useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const USER_PHOTO_STORAGE_KEY = "@user_photo_tryon";
const SELECTED_CLOTHING_STORAGE_KEY = "@selected_clothing_tryon"; // 🔥 恢复使用持久化

export function useTryOnData() {
  const [userPhoto, setUserPhoto] = useState(null);
  const [selectedClothing, setSelectedClothing] = useState([]); // 🔥 内存状态 + AsyncStorage持久化

  console.log("🔄 [useTryOnData] Current state:", {
    userPhoto: !!userPhoto,
    selectedClothingCount: selectedClothing?.length || 0,
  });

  useEffect(() => {
    initializeScreen();
  }, []);

  const initializeScreen = async () => {
    try {
      await loadSavedUserPhoto();
      await loadSavedClothing(); // 🔥 恢复加载保存的衣物选择
      console.log("✅ [useTryOnData] Initialized with saved data");
    } catch (error) {
      console.error("初始化页面失败:", error);
    }
  };

  const loadSavedUserPhoto = async () => {
    try {
      const savedPhoto = await AsyncStorage.getItem(USER_PHOTO_STORAGE_KEY);
      if (savedPhoto) {
        const photoData = JSON.parse(savedPhoto);
        setUserPhoto(photoData);
        console.log("✅ [useTryOnData] Loaded saved user photo");
      }
    } catch (error) {
      console.error("加载用户照片失败:", error);
    }
  };

  // 🔥 恢复加载保存的衣物选择
  const loadSavedClothing = async () => {
    try {
      const savedClothing = await AsyncStorage.getItem(
        SELECTED_CLOTHING_STORAGE_KEY,
      );
      if (savedClothing) {
        const clothingData = JSON.parse(savedClothing);
        if (Array.isArray(clothingData) && clothingData.length > 0) {
          setSelectedClothing(clothingData);
          console.log(
            "✅ [useTryOnData] Loaded saved clothing:",
            clothingData.length,
            "items",
          );
        }
      }
    } catch (error) {
      console.error("加载保存的衣物失败:", error);
    }
  };

  const saveUserPhoto = async (photoData) => {
    try {
      await AsyncStorage.setItem(
        USER_PHOTO_STORAGE_KEY,
        JSON.stringify(photoData),
      );
      setUserPhoto(photoData);
      console.log("✅ [useTryOnData] Saved user photo");
    } catch (error) {
      console.error("保存用户照片失败:", error);
    }
  };

  const clearUserPhoto = async () => {
    try {
      await AsyncStorage.removeItem(USER_PHOTO_STORAGE_KEY);
      setUserPhoto(null);
      console.log("✅ [useTryOnData] Cleared user photo");
    } catch (error) {
      console.error("清除用户照片失败:", error);
    }
  };

  // 🔥 恢复持久化到 AsyncStorage，改为async函数
  const updateSelectedClothing = useCallback(async (clothingData) => {
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("💾 [useTryOnData] updateSelectedClothing called");
    console.log("📦 [useTryOnData] Received data:", {
      type: typeof clothingData,
      isArray: Array.isArray(clothingData),
      length: clothingData?.length,
      data: clothingData,
    });

    try {
      // 确保数据是数组
      const clothingArray = Array.isArray(clothingData) ? clothingData : [];

      console.log("🔄 [useTryOnData] Processed array:", {
        length: clothingArray.length,
        items: clothingArray.map((item) => ({
          id: item.id,
          name: item.name,
          hasImage: !!(item.image_url || item.processed_image_url),
        })),
      });

      // 🔥 保存到 AsyncStorage
      await AsyncStorage.setItem(
        SELECTED_CLOTHING_STORAGE_KEY,
        JSON.stringify(clothingArray),
      );

      // 🔥 更新内存状态
      setSelectedClothing(clothingArray);

      console.log(
        "✅ [useTryOnData] State updated and saved with",
        clothingArray.length,
        "items",
      );
    } catch (error) {
      console.error("❌ [useTryOnData] Failed to update clothing:", error);
    }
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  }, []); // 空依赖数组，setSelectedClothing 是稳定的

  // 🔥 恢复清除 AsyncStorage
  const clearSelectedClothing = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(SELECTED_CLOTHING_STORAGE_KEY);
      setSelectedClothing([]);
      console.log(
        "✅ [useTryOnData] Cleared selected clothing (from memory and storage)",
      );
    } catch (error) {
      console.error("❌ [useTryOnData] Failed to clear clothing:", error);
    }
  }, []); // 空依赖数组

  return {
    userPhoto,
    selectedClothing,
    saveUserPhoto,
    clearUserPhoto,
    setSelectedClothing: updateSelectedClothing,
    clearSelectedClothing,
  };
}
