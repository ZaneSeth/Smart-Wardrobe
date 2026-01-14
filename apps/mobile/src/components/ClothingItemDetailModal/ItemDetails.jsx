import React from "react";
import { View, Text } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import {
  Calendar,
  Star,
  Palette,
  Package,
  MapPin,
  Tag,
  Folder,
  Hash,
} from "lucide-react-native";
import { DetailInfoRow } from "./DetailInfoCard";
import { formatDate, getSeasonText } from "./utils";

export function ItemDetails({ item, hasProcessedImage, hideCategory = false }) {
  return (
    <Animated.View entering={FadeInDown.delay(100)}>
      <Text
        style={{
          fontSize: 18,
          fontWeight: "bold",
          color: "#111827",
          marginBottom: 16,
        }}
      >
        衣物信息
      </Text>

      {/* 1. 📁 分类 - 🔥 根据 hideCategory 控制是否显示 */}
      {!hideCategory && (
        <DetailInfoRow
          icon={Folder}
          iconColor="#3B82F6"
          title="分类"
          value={item.category_name || "未分类"}
          showEmpty={true}
        />
      )}

      {/* 2. 🔢 编号 - 显示衣物编号 */}
      <DetailInfoRow
        icon={Hash}
        iconColor="#8B5CF6"
        title="编号"
        value={item.item_number || "未分配"}
        showEmpty={true}
      />

      {/* 3. 🎨 颜色 - 直接显示文字，无圆形图标 */}
      <DetailInfoRow
        icon={Palette}
        iconColor="#F59E0B"
        title="颜色"
        value={item.color}
        showEmpty={true}
      />

      {/* 4. ⭐ 品牌 - 如有值则显示，如无显示空白 */}
      <DetailInfoRow
        icon={Star}
        iconColor="#A855F7"
        title="品牌"
        value={item.brand}
        showEmpty={true}
      />

      {/* 5. 📦 尺码 - 如有值则显示，如无显示空白 */}
      <DetailInfoRow
        icon={Package}
        iconColor="#10B981"
        title="尺码"
        value={item.size_info}
        showEmpty={true}
      />

      {/* 6. 🌸 适用季节 - 始终显示 */}
      <DetailInfoRow
        icon={Calendar}
        iconColor="#06B6D4"
        title="适用季节"
        value={getSeasonText(item.season || "spring_summer")}
        showEmpty={true}
      />

      {/* 7. 📍 存放位置 - 如有值则显示，如无显示空白 */}
      <DetailInfoRow
        icon={MapPin}
        iconColor="#EF4444"
        title="存放位置"
        value={item.storage_location}
        showEmpty={true}
      />

      {/* 8. 🏷️ 标签 - 如有标签则显示，如无显示空白 */}
      {item.tags && item.tags.length > 0 ? (
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 12,
            padding: 14,
            marginBottom: 10,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 3,
            elevation: 1,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <View
              style={{
                backgroundColor: "#F97316",
                borderRadius: 8,
                padding: 6,
                marginRight: 10,
              }}
            >
              <Tag size={16} color="#FFFFFF" />
            </View>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "600",
                color: "#374151",
              }}
            >
              标签
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 8,
              marginLeft: 32,
            }}
          >
            {item.tags.map((tag, index) => (
              <View
                key={index}
                style={{
                  backgroundColor: "#F3F4F6",
                  borderRadius: 12,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    color: "#374151",
                    fontWeight: "500",
                  }}
                >
                  {tag}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : (
        <DetailInfoRow
          icon={Tag}
          iconColor="#F97316"
          title="标签"
          value=""
          showEmpty={true}
        />
      )}

      {/* 9. 📅 添加日期 - 格式化显示 */}
      <DetailInfoRow
        icon={Calendar}
        iconColor="#6B7280"
        title="添加日期"
        value={formatDate(item.created_at || item.item_created_at)}
        showEmpty={true}
      />
    </Animated.View>
  );
}
