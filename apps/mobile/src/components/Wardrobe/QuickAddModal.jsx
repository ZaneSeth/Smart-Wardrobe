import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Camera, ImageIcon, X } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import quickAddEventBus from "@/utils/quickAddEventBus";

export function QuickAddModal({ visible, onClose }) {
  const [loading, setLoading] = useState(false);

  // 拍照添加
  const handleCamera = async () => {
    try {
      setLoading(true);

      // 请求相机权限
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("提示", "需要相机权限才能拍摄照片");
        setLoading(false);
        return;
      }

      // 关闭当前弹窗
      onClose();

      // 延迟一下,确保弹窗关闭动画完成
      setTimeout(async () => {
        // 🔒 打开相机（不保留 EXIF 元数据）
        // 移除 EXIF 的原因：
        // 1. 保护隐私（移除GPS位置、设备信息）
        // 2. 我们使用 AI 智能检测方向，不需要 EXIF 方向信息
        const result = await ImagePicker.launchCameraAsync({
          allowsEditing: false,
          quality: 0.9,
          exif: false, // 🔒 不保留 EXIF 元数据
        });

        setLoading(false);

        if (!result.canceled && result.assets && result.assets.length > 0) {
          const imageUri = result.assets[0].uri;
          console.log("📷 拍照完成（EXIF已移除）:", imageUri);

          // 🔥 使用事件总线传递数据
          quickAddEventBus.setPendingData({
            type: "single",
            imageUri: imageUri,
            source: "camera",
          });

          // ✅ 修复：在 (tabs) 内部使用相对路径，不需要 /(tabs) 前缀
          router.push("/add-item");
        }
      }, 300);
    } catch (error) {
      console.error("拍照失败:", error);
      Alert.alert("错误", "拍照失败，请重试");
      setLoading(false);
    }
  };

  // 从相册选择
  const handleLibrary = async () => {
    try {
      setLoading(true);

      // 请求相册权限
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("提示", "需要相册权限才能选择照片");
        setLoading(false);
        return;
      }

      // 关闭当前弹窗
      onClose();

      // 延迟一下，确保弹窗关闭动画完成
      setTimeout(async () => {
        // 🔒 打开相册（不保留 EXIF 元数据）
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsMultipleSelection: true,
          quality: 0.9,
          exif: false, // 🔒 不保留 EXIF 元数据（保护隐私）
        });

        setLoading(false);

        if (!result.canceled && result.assets && result.assets.length > 0) {
          console.log(`📱 选择了 ${result.assets.length} 张照片（EXIF已移除）`);

          if (result.assets.length === 1) {
            // 单张图片 - 使用事件总线传递
            const imageUri = result.assets[0].uri;
            console.log("📷 单张图片，跳转到编辑步骤");

            quickAddEventBus.setPendingData({
              type: "single",
              imageUri: imageUri,
              source: "library",
            });

            // ✅ 修复：在 (tabs) 内部使用相对路径，不需要 /(tabs) 前缀
            router.push("/add-item");
          } else {
            // 多张图片 - 使用事件总线传递
            console.log("📷 多张图片，跳转到批量导入");

            quickAddEventBus.setPendingData({
              type: "batch",
              images: result.assets.map((asset) => ({
                uri: asset.uri,
                width: asset.width,
                height: asset.height,
              })),
              source: "library",
            });

            // ✅ 修复：在 (tabs) 内部使用相对路径，不需要 /(tabs) 前缀
            router.push("/add-item");
          }
        }
      }, 300);
    } catch (error) {
      console.error("选择照片失败:", error);
      Alert.alert("错误", "选择照片失败，请重试");
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={{
          flex: 1,
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 20,
        }}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()}
        >
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 24,
              paddingBottom: 24,
              paddingTop: 20,
              paddingHorizontal: 20,
              width: 340,
              maxWidth: "100%",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.15,
              shadowRadius: 16,
              elevation: 8,
            }}
          >
            {/* 标题栏 */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 24,
              }}
            >
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "bold",
                  color: "#111827",
                }}
              >
                添加衣物
              </Text>
              <TouchableOpacity
                onPress={onClose}
                style={{
                  padding: 8,
                  backgroundColor: "#F3F4F6",
                  borderRadius: 12,
                }}
              >
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {loading ? (
              <View
                style={{
                  paddingVertical: 40,
                  alignItems: "center",
                }}
              >
                <ActivityIndicator size="large" color="#F59E0B" />
                <Text
                  style={{
                    marginTop: 12,
                    fontSize: 14,
                    color: "#6B7280",
                  }}
                >
                  正在打开...
                </Text>
              </View>
            ) : (
              <View style={{ gap: 12 }}>
                {/* 🎯 主选项：从相册选择（橙色高亮） */}
                <TouchableOpacity
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: "#FEF3E2",
                    paddingVertical: 20,
                    paddingHorizontal: 20,
                    borderRadius: 16,
                    borderWidth: 2,
                    borderColor: "#FDBA74",
                  }}
                  onPress={handleLibrary}
                >
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      backgroundColor: "#F59E0B",
                      borderRadius: 12,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <ImageIcon size={24} color="#FFFFFF" />
                  </View>
                  <View style={{ marginLeft: 16, flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 18,
                        fontWeight: "bold",
                        color: "#111827",
                      }}
                    >
                      从相册选择
                    </Text>
                    <Text
                      style={{
                        fontSize: 14,
                        color: "#6B7280",
                        marginTop: 2,
                      }}
                    >
                      支持单选或批量导入
                    </Text>
                  </View>
                </TouchableOpacity>

                {/* 次要选项：拍照（白色次要） */}
                <TouchableOpacity
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: "#FFFFFF",
                    paddingVertical: 20,
                    paddingHorizontal: 20,
                    borderRadius: 16,
                    borderWidth: 2,
                    borderColor: "#E5E7EB",
                  }}
                  onPress={handleCamera}
                >
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      backgroundColor: "#F3F4F6",
                      borderRadius: 12,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Camera size={24} color="#6B7280" />
                  </View>
                  <View style={{ marginLeft: 16, flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 18,
                        fontWeight: "bold",
                        color: "#111827",
                      }}
                    >
                      拍照
                    </Text>
                    <Text
                      style={{
                        fontSize: 14,
                        color: "#6B7280",
                        marginTop: 2,
                      }}
                    >
                      立即拍摄，智能识别
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}
