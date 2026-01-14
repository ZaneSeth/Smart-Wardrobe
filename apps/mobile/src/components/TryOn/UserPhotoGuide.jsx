import React, { useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Camera, Image as ImageIcon, UserCircle } from "lucide-react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

export function UserPhotoGuide({
  onTakePhoto,
  onPickPhoto,
  uploading = false,
}) {
  const [showUploadOptions, setShowUploadOptions] = useState(false);

  // 如果正在上传，显示上传状态
  if (uploading) {
    return (
      <Animated.View
        entering={FadeInDown}
        style={{ flex: 1, justifyContent: "center" }}
      >
        <View
          style={{
            backgroundColor: "#EBF8FF",
            borderRadius: 12,
            padding: 24,
            marginHorizontal: 20,
            borderLeftWidth: 4,
            borderLeftColor: "#3B82F6",
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <ActivityIndicator
            size="small"
            color="#3B82F6"
            style={{ marginRight: 12 }}
          />
          <Text
            style={{
              fontSize: 14,
              fontWeight: "600",
              color: "#1E40AF",
              flex: 1,
            }}
          >
            正在上传照片，请稍候...
          </Text>
        </View>
      </Animated.View>
    );
  }

  // 如果已经显示上传选项，显示上传方式选择
  if (showUploadOptions) {
    return (
      <Animated.View
        entering={FadeInDown}
        style={{ flex: 1, justifyContent: "center" }}
      >
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: 24,
            marginHorizontal: 20,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.05,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: "#111827",
              marginBottom: 24,
              textAlign: "center",
            }}
          >
            选择上传方式
          </Text>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              paddingHorizontal: 20,
            }}
          >
            <TouchableOpacity
              onPress={onTakePhoto}
              style={{
                flex: 1,
                alignItems: "center",
                backgroundColor: "#F3F4F6",
                borderRadius: 16,
                paddingVertical: 24,
                paddingHorizontal: 16,
                marginRight: 12,
              }}
            >
              <Camera size={32} color="#374151" style={{ marginBottom: 12 }} />
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#374151",
                  textAlign: "center",
                }}
              >
                相机拍摄
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onPickPhoto}
              style={{
                flex: 1,
                alignItems: "center",
                backgroundColor: "#F3F4F6",
                borderRadius: 16,
                paddingVertical: 24,
                paddingHorizontal: 16,
                marginLeft: 12,
              }}
            >
              <ImageIcon
                size={32}
                color="#374151"
                style={{ marginBottom: 12 }}
              />
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#374151",
                  textAlign: "center",
                }}
              >
                从相册
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => setShowUploadOptions(false)}
            style={{
              marginTop: 16,
              paddingVertical: 12,
            }}
          >
            <Text
              style={{
                fontSize: 14,
                fontWeight: "500",
                color: "#6B7280",
                textAlign: "center",
              }}
            >
              取消
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  }

  // 默认显示占位符
  return (
    <Animated.View
      entering={FadeInDown}
      style={{ flex: 1, justifyContent: "center" }}
    >
      <TouchableOpacity
        onPress={() => setShowUploadOptions(true)}
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 20,
          marginHorizontal: 20,
          paddingVertical: 60,
          paddingHorizontal: 40,
          alignItems: "center",
          justifyContent: "center",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
          elevation: 3,
          borderWidth: 2,
          borderColor: "#E5E7EB",
          borderStyle: "dashed",
        }}
      >
        <UserCircle size={80} color="#D1D5DB" strokeWidth={1.5} />
        <Text
          style={{
            fontSize: 18,
            fontWeight: "600",
            color: "#374151",
            marginTop: 20,
            textAlign: "center",
          }}
        >
          上传人物照片
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: "#6B7280",
            marginTop: 8,
            textAlign: "center",
            lineHeight: 20,
          }}
        >
          点击此处上传全身照{"\n"}获得最佳试衣效果
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}
