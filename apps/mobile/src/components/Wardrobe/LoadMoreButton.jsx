import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { ChevronDown, MoreHorizontal } from "lucide-react-native";

export function LoadMoreButton({
  loading = false,
  hasMore = false,
  onLoadMore = null,
  totalItems = 0,
  loadedItems = 0,
  style = {},
}) {
  if (!hasMore) {
    // 已加载完所有数据
    return (
      <View
        style={{
          paddingVertical: 16,
          paddingHorizontal: 20,
          alignItems: "center",
          ...style,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingVertical: 8,
            paddingHorizontal: 16,
            backgroundColor: "#F3F4F6",
            borderRadius: 20,
          }}
        >
          <MoreHorizontal size={16} color="#6B7280" />
          <Text style={{ fontSize: 13, color: "#6B7280" }}>
            已加载全部 {totalItems} 项
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View
      style={{
        paddingVertical: 16,
        paddingHorizontal: 20,
        alignItems: "center",
        ...style,
      }}
    >
      <TouchableOpacity
        onPress={onLoadMore}
        disabled={loading}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingVertical: 12,
          paddingHorizontal: 20,
          backgroundColor: loading ? "#F3F4F6" : "#8B5CF6",
          borderRadius: 25,
          minWidth: 140,
          justifyContent: "center",
          opacity: loading ? 0.7 : 1,
        }}
      >
        {loading ? (
          <>
            <ActivityIndicator size="small" color="#6B7280" />
            <Text style={{ fontSize: 14, color: "#6B7280", fontWeight: "500" }}>
              加载中...
            </Text>
          </>
        ) : (
          <>
            <ChevronDown size={16} color="#fff" />
            <Text style={{ fontSize: 14, color: "#fff", fontWeight: "500" }}>
              加载更多
            </Text>
          </>
        )}
      </TouchableOpacity>

      {/* 显示加载进度 */}
      <View style={{ marginTop: 8, alignItems: "center" }}>
        <Text style={{ fontSize: 12, color: "#9CA3AF" }}>
          已加载 {loadedItems} / {totalItems} 项
        </Text>
        {totalItems > 0 && (
          <View
            style={{
              marginTop: 4,
              width: 100,
              height: 2,
              backgroundColor: "#E5E7EB",
              borderRadius: 1,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                height: "100%",
                width: `${Math.min((loadedItems / totalItems) * 100, 100)}%`,
                backgroundColor: loading ? "#6B7280" : "#8B5CF6",
                borderRadius: 1,
              }}
            />
          </View>
        )}
      </View>
    </View>
  );
}
