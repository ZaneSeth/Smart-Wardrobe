import React from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { Image } from "expo-image";
import { X, Loader2, Check, Plus } from "lucide-react-native";

export function BatchImageGrid({
  selectedImages,
  removeImage,
  setSelectedImages,
  onAddMore, // 🔥 新增：添加更多图片的回调
}) {
  const getStatusIcon = (status) => {
    switch (status) {
      case "uploading":
        return <Loader2 size={20} color="#FFFFFF" />;
      case "completed":
        return <Check size={20} color="#FFFFFF" />;
      case "failed":
        return <X size={20} color="#FFFFFF" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "uploading":
        return "#F59E0B";
      case "completed":
        return "#10B981";
      case "failed":
        return "#EF4444";
      default:
        return "transparent";
    }
  };

  const renderImageItem = (image) => (
    <View
      key={image.id}
      style={{
        width: "48%",
        aspectRatio: 1,
        marginBottom: 12,
        borderRadius: 12,
        overflow: "hidden",
        position: "relative",
      }}
    >
      <Image
        source={{ uri: image.uri }}
        style={{ width: "100%", height: "100%" }}
        contentFit="cover"
        transition={100}
      />

      {image.status !== "pending" && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: getStatusColor(image.status) + "80",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {getStatusIcon(image.status)}
        </View>
      )}

      {image.status === "pending" && (
        <TouchableOpacity
          style={{
            position: "absolute",
            top: 8,
            right: 8,
            backgroundColor: "#00000080",
            borderRadius: 20,
            padding: 6,
          }}
          onPress={() => removeImage(image.id)}
        >
          <X size={16} color="#FFFFFF" />
        </TouchableOpacity>
      )}

      {image.status === "failed" && image.error && (
        <TouchableOpacity
          style={{
            position: "absolute",
            bottom: 8,
            left: 8,
            right: 8,
            backgroundColor: "#00000080",
            borderRadius: 6,
            padding: 4,
          }}
          onPress={() => {
            Alert.alert("上传失败", image.error, [
              { text: "确定", style: "default" },
              {
                text: "重试",
                onPress: () => {
                  setSelectedImages((prev) =>
                    prev.map((img) =>
                      img.id === image.id
                        ? { ...img, status: "pending", error: undefined }
                        : img,
                    ),
                  );
                },
              },
            ]);
          }}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 10,
              textAlign: "center",
            }}
            numberOfLines={2}
          >
            {image.error.length > 30
              ? image.error.substring(0, 30) + "..."
              : image.error}
          </Text>
        </TouchableOpacity>
      )}

      {image.status === "completed" && (
        <TouchableOpacity
          style={{
            position: "absolute",
            bottom: 8,
            left: 8,
            right: 8,
            backgroundColor: image.analysisSuccessful
              ? "#00000090"
              : "#FF6B3580",
            borderRadius: 6,
            padding: 6,
            borderWidth: image.analysisSuccessful ? 0 : 1,
            borderColor: image.analysisSuccessful ? "transparent" : "#FF6B35",
          }}
          onPress={() => {
            if (image.analysisSuccessful && image.analyzedData) {
              const data = image.analyzedData;
              const info = [
                `名称: ${data.name || "未知"}`,
                `颜色: ${data.color || "未知"}`,
                data.brand ? `品牌: ${data.brand}` : null,
                `季节: ${data.season === "spring_summer" ? "春夏" : "秋冬"}`,
                data.tags?.length > 0 ? `标签: ${data.tags.join(", ")}` : null,
              ]
                .filter(Boolean)
                .join("\n");

              Alert.alert("✅ AI识别结果", info, [{ text: "确定" }]);
            } else {
              Alert.alert(
                "⚠️ 需要手动分类",
                `AI识别失败：${image.analysisError || "未知错误"}\n\n这个衣物被标记为"未分类"，请稍后在衣橱中手动调整分类。`,
                [{ text: "确定" }],
              );
            }
          }}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 10,
              textAlign: "center",
              fontWeight: "600",
            }}
            numberOfLines={2}
          >
            {image.analysisSuccessful ? (
              <>
                {image.analyzedData?.name || "衣物"}
                {image.analyzedData?.color
                  ? ` • ${image.analyzedData.color}`
                  : ""}
              </>
            ) : (
              "⚠️ 需要手动分类"
            )}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  // 🔥 新增：渲染"添加更多"卡片
  const renderAddMoreCard = () => (
    <TouchableOpacity
      key="add-more"
      style={{
        width: "48%",
        aspectRatio: 1,
        marginBottom: 12,
        borderRadius: 12,
        backgroundColor: "#F9FAFB",
        borderWidth: 2,
        borderColor: "#E5E7EB",
        borderStyle: "dashed",
        justifyContent: "center",
        alignItems: "center",
      }}
      onPress={onAddMore}
    >
      <View
        style={{
          backgroundColor: "#8B5CF6",
          borderRadius: 24,
          padding: 12,
          marginBottom: 8,
        }}
      >
        <Plus size={24} color="#FFFFFF" />
      </View>
      <Text
        style={{
          fontSize: 14,
          fontWeight: "600",
          color: "#6B7280",
        }}
      >
        添加更多
      </Text>
    </TouchableOpacity>
  );

  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
      }}
    >
      {selectedImages.map((image) => renderImageItem(image))}
      {onAddMore && renderAddMoreCard()}
    </View>
  );
}
