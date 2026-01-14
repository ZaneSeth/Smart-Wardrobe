import { Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { processImageWithOrientation } from "./imageProcessing";

export async function pickSingleImageFromLibrary(
  setImageUri,
  setStep,
  setCurrentMode,
  setFormData, // 🔄 新增：用于保存方向检测结果
  setLoading, // 🔄 新增：用于显示处理状态
) {
  try {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("需要权限", "请允许访问相册");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      allowsMultipleSelection: false,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setCurrentMode("single");

      // 🔄 新增：自动方向检测和图片处理
      console.log("🧭 开始图片方向检测和处理...");
      setLoading(true);

      try {
        const processedResult = await processImageWithOrientation(
          result.assets[0].uri,
          {}, // 暂时没有衣物信息，后续可以从用户输入获取
        );

        setImageUri(processedResult.uri);

        // 保存方向检测结果到表单数据
        if (setFormData) {
          setFormData((prev) => ({
            ...prev,
            orientationResult: processedResult.orientationResult,
          }));
        }

        console.log("✅ 图片处理完成:", {
          原图: result.assets[0].uri,
          处理后: processedResult.uri,
          方向调整: processedResult.orientationResult?.adjusted
            ? "已调整"
            : "无需调整",
        });
      } catch (error) {
        console.warn("⚠️ 图片处理失败，使用原图:", error);
        setImageUri(result.assets[0].uri);

        // 记录处理失败的信息
        if (setFormData) {
          setFormData((prev) => ({
            ...prev,
            orientationResult: {
              uri: result.assets[0].uri,
              adjusted: false,
              error: "自动处理失败",
              fallback: true,
            },
          }));
        }
      } finally {
        setLoading(false);
      }

      setStep("edit");
    }
  } catch (error) {
    console.error("Error picking single image:", error);
    Alert.alert("错误", "选择图片失败");
    if (setLoading) setLoading(false);
  }
}

export async function pickMultipleImagesFromLibrary(
  setSelectedImages,
  setStep,
  setCurrentMode,
) {
  try {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("需要权限", "请允许访问相册");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setCurrentMode("multi");
      setSelectedImages(result.assets);
      setStep("batch");
    }
  } catch (error) {
    console.error("Error picking multiple images:", error);
    Alert.alert("错误", "选择图片失败");
  }
}

export async function pickImagesFromLibraryAuto(
  setImageUri,
  setSelectedImages,
  setStep,
  setCurrentMode,
  setFormData, // 🔄 新增：用于保存方向检测结果
  setLoading, // 🔄 新增：用于显示处理状态
) {
  try {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("需要权限", "请允许访问相册");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const selectedCount = result.assets.length;
      console.log(`📸 用户选择了 ${selectedCount} 张图片`);

      if (selectedCount === 1) {
        console.log("🔄 单张图片，进入单品编辑流程");
        setCurrentMode("single");

        // 🔄 新增：自动方向检测和图片处理
        console.log("🧭 开始图片方向检测和处理...");
        if (setLoading) setLoading(true);

        try {
          const processedResult = await processImageWithOrientation(
            result.assets[0].uri,
            {}, // 暂时没有衣物信息，后续可以从用户输入获取
          );

          setImageUri(processedResult.uri);

          // 保存方向检测结果到表单数据
          if (setFormData) {
            setFormData((prev) => ({
              ...prev,
              orientationResult: processedResult.orientationResult,
            }));
          }

          console.log("✅ 图片处理完成:", {
            原图: result.assets[0].uri,
            处理后: processedResult.uri,
            方向调整: processedResult.orientationResult?.adjusted
              ? "已调整"
              : "无需调整",
          });
        } catch (error) {
          console.warn("⚠️ 图片处理失败，使用原图:", error);
          setImageUri(result.assets[0].uri);

          // 记录处理失败的信息
          if (setFormData) {
            setFormData((prev) => ({
              ...prev,
              orientationResult: {
                uri: result.assets[0].uri,
                adjusted: false,
                error: "自动处理失败",
                fallback: true,
              },
            }));
          }
        } finally {
          if (setLoading) setLoading(false);
        }

        setStep("edit");
      } else {
        console.log("🔄 多张图片，进入批量处理流程");
        console.log("🔍 Setting selectedImages with assets:", {
          assetsCount: result.assets.length,
          firstAsset: result.assets[0]
            ? {
                uri: result.assets[0].uri,
                width: result.assets[0].width,
                height: result.assets[0].height,
                fileSize: result.assets[0].fileSize,
                mimeType: result.assets[0].mimeType,
                type: result.assets[0].type,
              }
            : "none",
        });
        setCurrentMode("multi");
        setSelectedImages(result.assets);
        console.log("🔍 About to setStep to batch");
        setStep("batch");
        console.log("✅ Finished setting state for batch mode");
      }
    }
  } catch (error) {
    console.error("Error picking images:", error);
    Alert.alert("错误", "选择图片失败");
    if (setLoading) setLoading(false);
  }
}

// Legacy function for backward compatibility
export async function pickImageFromLibrary(setImageUri, setStep) {
  try {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("需要权限", "请允许访问相册");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setStep("edit");
    }
  } catch (error) {
    console.error("Error picking image:", error);
    Alert.alert("错误", "选择图片失败");
  }
}
