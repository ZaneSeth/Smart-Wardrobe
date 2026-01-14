import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { ArrowLeft, Plus, Trash2, MapPin } from "lucide-react-native";
import useSettingsStore from "../../utils/settingsStore";

export default function StorageLocationManager() {
  const insets = useSafeAreaInsets();
  const {
    customStorageLocations,
    addCustomStorageLocation,
    removeCustomStorageLocation,
    loadCustomStorageLocations,
    getCommonStorageLocations,
  } = useSettingsStore();

  const [newLocation, setNewLocation] = React.useState("");

  // 加载自定义存放地点
  React.useEffect(() => {
    loadCustomStorageLocations();
  }, []);

  // 获取常用地点列表（用于判断是否是默认地点）
  const commonLocations = getCommonStorageLocations();

  const handleAddLocation = async () => {
    if (!newLocation.trim()) {
      Alert.alert("提示", "请输入存放地点名称");
      return;
    }

    const success = await addCustomStorageLocation(newLocation.trim());
    if (success) {
      setNewLocation("");
      Alert.alert("成功", "存放地点已添加");
    } else {
      Alert.alert("提示", "该存放地点已存在");
    }
  };

  const handleDeleteLocation = (location) => {
    Alert.alert("确认删除", `确定要删除"${location}"吗？`, [
      { text: "取消", style: "cancel" },
      {
        text: "删除",
        style: "destructive",
        onPress: async () => {
          await removeCustomStorageLocation(location);
          Alert.alert("成功", "存放地点已删除");
        },
      },
    ]);
  };

  return (
    <View
      style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />

      {/* Header */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 16,
          paddingVertical: 16,
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
        }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            backgroundColor: "#F3F4F6",
            padding: 8,
            borderRadius: 8,
          }}
        >
          <ArrowLeft size={20} color="#6B7280" />
        </TouchableOpacity>

        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: "#111827",
            }}
          >
            存放地点管理
          </Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* 添加新地点 - 简洁版 */}
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TextInput
              style={{
                flex: 1,
                backgroundColor: "#F9FAFB",
                borderWidth: 1,
                borderColor: "#E5E7EB",
                borderRadius: 12,
                paddingHorizontal: 16,
                paddingVertical: 12,
                fontSize: 15,
                color: "#111827",
              }}
              placeholder="输入新的存放地点"
              value={newLocation}
              onChangeText={setNewLocation}
              onSubmitEditing={handleAddLocation}
            />
            <TouchableOpacity
              style={{
                backgroundColor: "#10B981",
                paddingHorizontal: 20,
                paddingVertical: 12,
                borderRadius: 12,
                justifyContent: "center",
                alignItems: "center",
              }}
              onPress={handleAddLocation}
            >
              <Plus size={20} color="#FFFFFF" strokeWidth={2.5} />
            </TouchableOpacity>
          </View>
        </View>

        {/* 常用存放地点列表 */}
        <View style={{ paddingHorizontal: 16 }}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: "#111827",
              marginBottom: 12,
            }}
          >
            📍 常用存放地点
          </Text>

          {customStorageLocations.length === 0 ? (
            <View
              style={{
                backgroundColor: "#F9FAFB",
                borderRadius: 12,
                padding: 20,
                alignItems: "center",
              }}
            >
              <MapPin size={32} color="#D1D5DB" />
              <Text
                style={{
                  fontSize: 14,
                  color: "#9CA3AF",
                  marginTop: 8,
                  textAlign: "center",
                }}
              >
                还没有存放地点{"\n"}在上方输入框中添加您的第一个地点
              </Text>
            </View>
          ) : (
            <View style={{ gap: 8 }}>
              {customStorageLocations.map((location, index) => {
                return (
                  <View
                    key={index}
                    style={{
                      backgroundColor: "#F0FDF4",
                      borderWidth: 1,
                      borderColor: "#10B981",
                      borderRadius: 12,
                      padding: 12,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <View
                      style={{
                        flex: 1,
                        flexDirection: "row",
                        alignItems: "center",
                      }}
                    >
                      <MapPin size={18} color="#10B981" />
                      <Text
                        style={{
                          fontSize: 15,
                          fontWeight: "500",
                          color: "#065F46",
                          marginLeft: 8,
                        }}
                      >
                        {location}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={{
                        backgroundColor: "#FEE2E2",
                        padding: 8,
                        borderRadius: 8,
                      }}
                      onPress={() => handleDeleteLocation(location)}
                    >
                      <Trash2 size={16} color="#DC2626" />
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
