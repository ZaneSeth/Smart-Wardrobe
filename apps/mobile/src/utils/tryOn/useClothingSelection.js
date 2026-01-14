import { useState } from "react";
import { Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";

export function useClothingSelection() {
  const [showClothingSelection, setShowClothingSelection] = useState(false);
  const [urlInputVisible, setUrlInputVisible] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [uploadingFromUrl, setUploadingFromUrl] = useState(false);

  const takeClothingPhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("提示", "需要相机权限才能拍摄照片");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: false, // ✅ 不强制裁剪，保留完整照片
        quality: 0.8,
        exif: false, // 🔒 移除 EXIF 元数据（保护隐私）
      });

      if (!result.canceled) {
        Alert.alert("功能开发中", "拍摄服装功能即将上线！");
        setShowClothingSelection(false);
      }
    } catch (error) {
      console.error("Error taking clothing photo:", error);
      Alert.alert("错误", "拍摄服装失败");
    }
  };

  const pickClothingFromLibrary = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false, // ✅ 不强制裁剪，保留完整照片
        quality: 0.8,
        exif: false, // 🔒 移除 EXIF 元数据（保护隐私）
      });

      if (!result.canceled) {
        Alert.alert("功能开发中", "从相册添加服装功能即将上线！");
        setShowClothingSelection(false);
      }
    } catch (error) {
      console.error("Error picking clothing from library:", error);
      Alert.alert("错误", "选择服装失败");
    }
  };

  const pasteFromClipboard = async () => {
    try {
      const clipboardContent = await Clipboard.getStringAsync();
      if (
        clipboardContent &&
        (clipboardContent.startsWith("http://") ||
          clipboardContent.startsWith("https://"))
      ) {
        setUrlInput(clipboardContent);
        setUrlInputVisible(true);
      } else {
        Alert.alert("提示", "剪贴板中没有有效的图片链接");
      }
    } catch (error) {
      console.error("Error pasting from clipboard:", error);
      Alert.alert("错误", "读取剪贴板失败");
    }
  };

  const importFromUrl = async () => {
    if (!urlInput.trim()) {
      Alert.alert("提示", "请输入图片链接");
      return;
    }

    if (!urlInput.startsWith("http://") && !urlInput.startsWith("https://")) {
      Alert.alert(
        "提示",
        "请输入有效的图片链接（以 http:// 或 https:// 开头）",
      );
      return;
    }

    try {
      setUploadingFromUrl(true);
      Alert.alert("功能开发中", "从网页链接导入服装功能即将上线！");
      setUrlInputVisible(false);
      setUrlInput("");
      setShowClothingSelection(false);
    } catch (error) {
      console.error("Error importing from URL:", error);
      Alert.alert("错误", "导入失败");
    } finally {
      setUploadingFromUrl(false);
    }
  };

  const selectFromWardrobe = (currentlySelectedClothing = []) => {
    console.log("🛍️ [useClothingSelection] Opening wardrobe selection");
    console.log(
      "📦 [useClothingSelection] Current selection:",
      currentlySelectedClothing,
    );

    // 🔥 修复：从衣物对象中提取ID数组
    const selectedIds = currentlySelectedClothing.map((item) => item.id);
    console.log("📦 [useClothingSelection] Extracted IDs:", selectedIds);

    // 导航到衣橱选择页面，传递当前已选择的衣物ID
    router.push({
      pathname: "/wardrobe-selection",
      params: {
        selectedClothing: JSON.stringify(selectedIds),
      },
    });
    setShowClothingSelection(false);
  };

  return {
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
  };
}
