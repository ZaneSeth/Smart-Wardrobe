import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import {
  Camera,
  Image as ImageIcon,
  Globe,
  Package,
  ArrowLeft,
  Clipboard,
} from "lucide-react-native";

export function ClothingSelectionOptions({
  onClose,
  onSelectFromWardrobe,
  onTakePhoto,
  onPickFromLibrary,
  onShowUrlInput,
  onPasteFromClipboard,
}) {
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: "#111827",
          }}
        >
          选择服装来源
        </Text>
        <TouchableOpacity
          onPress={onClose}
          style={{
            padding: 8,
            backgroundColor: "#FFFFFF",
            borderRadius: 12,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.15,
            shadowRadius: 8,
            elevation: 4,
          }}
        >
          <ArrowLeft size={20} color="#374151" />
        </TouchableOpacity>
      </View>

      <View style={{ gap: 12 }}>
        {/* 1. 从衣橱选择 */}
        <TouchableOpacity
          onPress={onSelectFromWardrobe}
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#F8FAFC",
            borderRadius: 12,
            padding: 16,
            borderWidth: 1,
            borderColor: "#E2E8F0",
          }}
        >
          <View
            style={{
              backgroundColor: "#EBF4FF",
              borderRadius: 8,
              padding: 8,
              marginRight: 12,
            }}
          >
            <Package size={20} color="#3B82F6" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#111827",
              }}
            >
              从衣橱选择
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: "#6B7280",
                marginTop: 2,
              }}
            >
              从现有衣物中选择
            </Text>
          </View>
        </TouchableOpacity>

        {/* 2. 相机拍摄 */}
        <TouchableOpacity
          onPress={onTakePhoto}
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#F8FAFC",
            borderRadius: 12,
            padding: 16,
            borderWidth: 1,
            borderColor: "#E2E8F0",
          }}
        >
          <View
            style={{
              backgroundColor: "#F0FDF4",
              borderRadius: 8,
              padding: 8,
              marginRight: 12,
            }}
          >
            <Camera size={20} color="#10B981" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#111827",
              }}
            >
              相机拍摄
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: "#6B7280",
                marginTop: 2,
              }}
            >
              拍摄新的服装照片
            </Text>
          </View>
        </TouchableOpacity>

        {/* 3. 从相册选择 */}
        <TouchableOpacity
          onPress={onPickFromLibrary}
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#F8FAFC",
            borderRadius: 12,
            padding: 16,
            borderWidth: 1,
            borderColor: "#E2E8F0",
          }}
        >
          <View
            style={{
              backgroundColor: "#FEF3C7",
              borderRadius: 8,
              padding: 8,
              marginRight: 12,
            }}
          >
            <ImageIcon size={20} color="#F59E0B" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#111827",
              }}
            >
              从相册选择
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: "#6B7280",
                marginTop: 2,
              }}
            >
              从相册中选择服装图片
            </Text>
          </View>
        </TouchableOpacity>

        {/* 4. 网页链接 */}
        <TouchableOpacity
          onPress={onShowUrlInput}
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#F8FAFC",
            borderRadius: 12,
            padding: 16,
            borderWidth: 1,
            borderColor: "#E2E8F0",
          }}
        >
          <View
            style={{
              backgroundColor: "#F3E8FF",
              borderRadius: 8,
              padding: 8,
              marginRight: 12,
            }}
          >
            <Globe size={20} color="#8B5CF6" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#111827",
              }}
            >
              网页链接
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: "#6B7280",
                marginTop: 2,
              }}
            >
              从网页链接导入图片
            </Text>
          </View>
        </TouchableOpacity>

        {/* 5. 剪贴板 */}
        <TouchableOpacity
          onPress={onPasteFromClipboard}
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#F8FAFC",
            borderRadius: 12,
            padding: 16,
            borderWidth: 1,
            borderColor: "#E2E8F0",
          }}
        >
          <View
            style={{
              backgroundColor: "#FECACA",
              borderRadius: 8,
              padding: 8,
              marginRight: 12,
            }}
          >
            <Clipboard size={20} color="#EF4444" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#111827",
              }}
            >
              从剪贴板
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: "#6B7280",
                marginTop: 2,
              }}
            >
              粘贴剪贴板中的图片链接
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}
