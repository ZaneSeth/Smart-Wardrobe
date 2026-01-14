import { Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useUpload } from "@/utils/useUpload";

export function usePhotoActions(saveUserPhoto) {
  const [upload, { loading: uploading }] = useUpload();

  const takePhotoWithCamera = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("提示", "需要相机权限才能拍摄照片");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: false, // ✅ 不强制裁剪，允许拍摄完整照片
        quality: 0.8,
        exif: false, // 🔒 移除 EXIF 元数据（保护隐私）
      });

      if (!result.canceled) {
        const photoData = result.assets[0];

        // 🚀 Upload the photo to get a public URL
        Alert.alert("上传中", "正在上传照片，请稍候...");

        const uploadResult = await upload({ reactNativeAsset: photoData });

        if (uploadResult.error) {
          Alert.alert("上传失败", `照片上传失败: ${uploadResult.error}`);
          return;
        }

        // 🎯 Store the public URL instead of local URI
        const photoWithPublicUrl = {
          ...photoData,
          uri: uploadResult.url, // Replace local URI with public URL
          publicUrl: uploadResult.url, // Keep track of the public URL
          isUploaded: true,
        };

        await saveUserPhoto(photoWithPublicUrl);
        Alert.alert("成功", "照片上传成功！");
      }
    } catch (error) {
      console.error("Error taking photo:", error);
      Alert.alert("错误", `拍照失败: ${error.message}`);
    }
  };

  const pickUserPhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false, // ✅ 不强制裁剪，允许选择完整照片
        quality: 0.8,
        exif: false, // 🔒 移除 EXIF 元数据（保护隐私）
      });

      if (!result.canceled) {
        const photoData = result.assets[0];

        // 🚀 Upload the photo to get a public URL
        Alert.alert("上传中", "正在上传照片，请稍候...");

        const uploadResult = await upload({ reactNativeAsset: photoData });

        if (uploadResult.error) {
          Alert.alert("上传失败", `照片上传失败: ${uploadResult.error}`);
          return;
        }

        // 🎯 Store the public URL instead of local URI
        const photoWithPublicUrl = {
          ...photoData,
          uri: uploadResult.url, // Replace local URI with public URL
          publicUrl: uploadResult.url, // Keep track of the public URL
          isUploaded: true,
        };

        await saveUserPhoto(photoWithPublicUrl);
        Alert.alert("成功", "照片上传成功！");
      }
    } catch (error) {
      console.error("Error picking photo:", error);
      Alert.alert("错误", `选择照片失败: ${error.message}`);
    }
  };

  return {
    takePhotoWithCamera,
    pickUserPhoto,
    uploading, // Export uploading state
  };
}
