import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Menu, Trash2, X, Check } from "lucide-react-native";

export function OutfitsHeader({
  insets,
  selectedSeason,
  onSeasonChange,
  onMenuPress,
  deleteMode = false,
  selectedFavorites = [], // 修改参数名
  onToggleDeleteMode,
  onDeleteSelected,
}) {
  return (
    <View
      style={{
        paddingTop: insets.top + 16,
        paddingHorizontal: 20,
        paddingBottom: 16,
        backgroundColor: "#FFFFFF",
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <TouchableOpacity
          onPress={onMenuPress}
          style={{
            padding: 8,
            backgroundColor: "#F3F4F6",
            borderRadius: 8,
          }}
        >
          <Menu size={20} color="#374151" />
        </TouchableOpacity>
      </View>

      {/* Title Row with Delete Button - 居中布局 */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
          marginBottom: deleteMode ? 8 : 16,
          position: "relative",
        }}
      >
        {/* 标题居中 */}
        <Text
          style={{
            fontSize: 24,
            fontWeight: "bold",
            color: "#111827",
          }}
        >
          我的收藏
        </Text>

        {/* 删除按钮或删除模式操作 - 绝对定位到右侧 */}
        <View
          style={{
            position: "absolute",
            right: 0,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >
          {deleteMode ? (
            <>
              {/* 删除按钮 */}
              {selectedFavorites.length > 0 && (
                <TouchableOpacity
                  onPress={onDeleteSelected}
                  style={{
                    paddingVertical: 6,
                    paddingHorizontal: 12,
                    backgroundColor: "#EF4444",
                    borderRadius: 8,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "600",
                      color: "#FFFFFF",
                    }}
                  >
                    删除 ({selectedFavorites.length})
                  </Text>
                </TouchableOpacity>
              )}

              {/* 取消按钮 */}
              <TouchableOpacity
                onPress={onToggleDeleteMode}
                style={{
                  padding: 8,
                  backgroundColor: "#F3F4F6",
                  borderRadius: 8,
                }}
              >
                <X size={20} color="#374151" />
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              onPress={onToggleDeleteMode}
              style={{
                padding: 8,
                backgroundColor: "#F3F4F6",
                borderRadius: 8,
              }}
            >
              <Trash2 size={20} color="#374151" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 删除模式提示 */}
      {deleteMode && (
        <Text
          style={{
            fontSize: 14,
            color: "#EF4444",
            textAlign: "center",
            marginBottom: 16,
            fontWeight: "500",
          }}
        >
          选择要删除的收藏文件夹
        </Text>
      )}

      {/* Season Toggle Buttons */}
      <View
        style={{
          flexDirection: "row",
          backgroundColor: "#F3F4F6",
          borderRadius: 12,
          padding: 4,
        }}
      >
        <TouchableOpacity
          style={{
            flex: 1,
            paddingVertical: 8,
            paddingHorizontal: 16,
            borderRadius: 8,
            backgroundColor:
              selectedSeason === "spring_summer" ? "#FFFFFF" : "transparent",
            shadowColor:
              selectedSeason === "spring_summer" ? "#000" : "transparent",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: selectedSeason === "spring_summer" ? 0.1 : 0,
            shadowRadius: selectedSeason === "spring_summer" ? 2 : 0,
            elevation: selectedSeason === "spring_summer" ? 2 : 0,
          }}
          onPress={() => onSeasonChange("spring_summer")}
        >
          <Text
            style={{
              textAlign: "center",
              fontSize: 14,
              fontWeight: selectedSeason === "spring_summer" ? "600" : "500",
              color: selectedSeason === "spring_summer" ? "#111827" : "#6B7280",
            }}
          >
            春夏季
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            flex: 1,
            paddingVertical: 8,
            paddingHorizontal: 16,
            borderRadius: 8,
            backgroundColor:
              selectedSeason === "autumn_winter" ? "#FFFFFF" : "transparent",
            shadowColor:
              selectedSeason === "autumn_winter" ? "#000" : "transparent",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: selectedSeason === "autumn_winter" ? 0.1 : 0,
            shadowRadius: selectedSeason === "autumn_winter" ? 2 : 0,
            elevation: selectedSeason === "autumn_winter" ? 2 : 0,
          }}
          onPress={() => onSeasonChange("autumn_winter")}
        >
          <Text
            style={{
              textAlign: "center",
              fontSize: 14,
              fontWeight: selectedSeason === "autumn_winter" ? "600" : "500",
              color: selectedSeason === "autumn_winter" ? "#111827" : "#6B7280",
            }}
          >
            秋冬季
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
