import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  X,
  Shirt,
  Heart,
  Camera,
  User,
  Star,
  ChevronRight,
  Bell,
  Palette,
  Shield,
  HelpCircle,
  Plus,
  Ruler,
  Check,
  ChevronDown,
  MapPin,
  RefreshCw,
  BookOpen,
} from "lucide-react-native";
import Animated, { SlideInLeft, FadeIn } from "react-native-reanimated";
import useSettingsStore from "../utils/settingsStore";

export default function SideMenu({ visible, onClose, onNavigate }) {
  const insets = useSafeAreaInsets();
  const { sizeStandard, setSizeStandard } = useSettingsStore();
  const [sizeSettingsExpanded, setSizeSettingsExpanded] = React.useState(false);
  const [storageSettingsExpanded, setStorageSettingsExpanded] =
    React.useState(false);

  const menuItems = [
    {
      icon: Shirt,
      title: "我的衣橱",
      subtitle: "管理你的衣物收藏",
      color: "#F59E0B",
      action: "/(tabs)/wardrobe",
    },
    {
      icon: Heart,
      title: "我的收藏",
      subtitle: "查看收藏的搭配",
      color: "#EF4444",
      action: "/(tabs)/outfits",
    },
    {
      icon: Camera,
      title: "虚拟试衣",
      subtitle: "AI智能试衣体验",
      color: "#8B5CF6",
      action: "/(tabs)/try-on",
    },
    {
      icon: BookOpen,
      title: "穿搭日记",
      subtitle: "记录每次精彩亮相",
      color: "#7C3AED",
      action: "/(tabs)/wear-diary",
    },
    {
      icon: Plus,
      title: "添加衣物",
      subtitle: "拍照或选择衣物",
      color: "#10B981",
      action: "/(tabs)/add-item",
    },
    {
      icon: User,
      title: "个人中心",
      subtitle: "账户设置和统计",
      color: "#3B82F6",
      action: "/(tabs)/profile",
    },
  ];

  const settingsItems = [
    {
      icon: Ruler,
      title: "尺码设置",
      subtitle: "设置默认尺码标准",
      action: "size-settings-expand",
    },
    {
      icon: MapPin,
      title: "存放地点设置",
      subtitle: "管理存放地点选项",
      action: "storage-settings-expand",
    },
    {
      icon: RefreshCw,
      title: "清除天气缓存",
      subtitle: "重新获取最新天气数据",
      action: "clear-weather-cache",
    },
    {
      icon: Bell,
      title: "通知设置",
    },
    {
      icon: Palette,
      title: "主题设置",
    },
    {
      icon: Shield,
      title: "隐私设置",
    },
    {
      icon: HelpCircle,
      title: "帮助与反馈",
    },
  ];

  const sizeOptions = [
    {
      value: "US",
      label: "美标 (US)",
      description: "美国尺码标准",
    },
    {
      value: "EU",
      label: "欧标 (EU)",
      description: "欧洲尺码标准",
    },
  ];

  const handleNavigation = (action) => {
    if (action) {
      router.push(action);
      onClose();
    }
  };

  const handleClearWeatherCache = async () => {
    try {
      await AsyncStorage.removeItem("weather_cache");
      Alert.alert("成功", "天气缓存已清除，下次打开衣橱将获取最新天气数据", [
        { text: "确定" },
      ]);
      console.log("✅ [SideMenu] 天气缓存已清除");
    } catch (error) {
      console.error("❌ [SideMenu] 清除缓存失败:", error);
      Alert.alert("失败", "清除天气缓存失败", [{ text: "确定" }]);
    }
  };

  const handleSettingsItemPress = (item) => {
    if (item.action === "size-settings-expand") {
      setSizeSettingsExpanded(!sizeSettingsExpanded);
    } else if (item.action === "storage-settings-expand") {
      setStorageSettingsExpanded(!storageSettingsExpanded);
    } else if (item.action === "clear-weather-cache") {
      handleClearWeatherCache();
    } else if (item.action) {
      handleNavigation(item.action);
    } else {
      onClose();
    }
  };

  const handleSizeSelect = (value) => {
    setSizeStandard(value);
  };

  const renderMenuItem = (item, index) => (
    <Animated.View key={index} entering={SlideInLeft.delay(index * 50)}>
      <TouchableOpacity
        style={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 8,
        }}
        onPress={() => handleNavigation(item.action)}
      >
        <View
          style={{
            backgroundColor: `${item.color}20`,
            borderRadius: 10,
            padding: 10,
            marginRight: 12,
          }}
        >
          <item.icon size={20} color={item.color} />
        </View>

        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 15,
              fontWeight: "600",
              color: "#111827",
              marginBottom: 2,
            }}
          >
            {item.title}
          </Text>
          {item.subtitle && (
            <Text
              style={{
                fontSize: 12,
                color: "#6B7280",
              }}
            >
              {item.subtitle}
            </Text>
          )}
        </View>

        <ChevronRight size={18} color="#9CA3AF" />
      </TouchableOpacity>
    </Animated.View>
  );

  const renderSettingsItem = (item, index) => (
    <Animated.View
      key={index}
      entering={SlideInLeft.delay((menuItems.length + index) * 50)}
    >
      <TouchableOpacity
        style={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 4,
          backgroundColor:
            (item.action === "size-settings-expand" && sizeSettingsExpanded) ||
            (item.action === "storage-settings-expand" &&
              storageSettingsExpanded)
              ? "#FEF3C7"
              : "transparent",
          borderRadius: 8,
        }}
        onPress={() => handleSettingsItemPress(item)}
      >
        <item.icon size={18} color="#6B7280" style={{ marginRight: 12 }} />

        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 15,
              color: "#111827",
            }}
          >
            {item.title}
          </Text>
          {item.subtitle && (
            <Text
              style={{
                fontSize: 12,
                color: "#6B7280",
                marginTop: 2,
              }}
            >
              {item.subtitle}
            </Text>
          )}
        </View>

        {item.action === "size-settings-expand" ||
        item.action === "storage-settings-expand" ? (
          (item.action === "size-settings-expand" && sizeSettingsExpanded) ||
          (item.action === "storage-settings-expand" &&
            storageSettingsExpanded) ? (
            <ChevronDown size={16} color="#F59E0B" />
          ) : (
            <ChevronRight size={16} color="#9CA3AF" />
          )
        ) : (
          <ChevronRight size={16} color="#9CA3AF" />
        )}
      </TouchableOpacity>

      {item.action === "size-settings-expand" && sizeSettingsExpanded && (
        <Animated.View
          entering={FadeIn}
          style={{
            paddingLeft: 46,
            paddingRight: 16,
            paddingTop: 8,
            paddingBottom: 12,
          }}
        >
          {sizeOptions.map((option, optIndex) => {
            const isSelected = sizeStandard === option.value;

            return (
              <TouchableOpacity
                key={option.value}
                style={{
                  backgroundColor: isSelected ? "#FEF3C7" : "#F9FAFB",
                  borderRadius: 12,
                  borderWidth: 2,
                  borderColor: isSelected ? "#F59E0B" : "#E5E7EB",
                  padding: 12,
                  marginBottom: optIndex < sizeOptions.length - 1 ? 8 : 0,
                  flexDirection: "row",
                  alignItems: "center",
                }}
                onPress={() => handleSizeSelect(option.value)}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 15,
                      fontWeight: "600",
                      color: isSelected ? "#D97706" : "#111827",
                      marginBottom: 2,
                    }}
                  >
                    {option.label}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: isSelected ? "#92400E" : "#6B7280",
                    }}
                  >
                    {option.description}
                  </Text>
                </View>

                {isSelected && (
                  <View
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 12,
                      backgroundColor: "#F59E0B",
                      alignItems: "center",
                      justifyContent: "center",
                      marginLeft: 8,
                    }}
                  >
                    <Check size={14} color="#FFFFFF" strokeWidth={3} />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </Animated.View>
      )}

      {item.action === "storage-settings-expand" && storageSettingsExpanded && (
        <Animated.View
          entering={FadeIn}
          style={{
            paddingLeft: 46,
            paddingRight: 16,
            paddingTop: 8,
            paddingBottom: 12,
          }}
        >
          <TouchableOpacity
            style={{
              backgroundColor: "#10B981",
              borderRadius: 12,
              padding: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
            }}
            onPress={() => {
              onClose();
              router.push("/(tabs)/storage-location-manager");
            }}
          >
            <Plus size={18} color="#FFFFFF" strokeWidth={2.5} />
            <Text
              style={{
                fontSize: 15,
                fontWeight: "600",
                color: "#FFFFFF",
                marginLeft: 8,
              }}
            >
              管理存放地点
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}
    </Animated.View>
  );

  const renderAppInfo = () => (
    <Animated.View
      entering={FadeIn.delay(500)}
      style={{
        paddingHorizontal: 16,
        paddingBottom: 32,
        alignItems: "center",
        borderTopWidth: 1,
        borderTopColor: "#E5E7EB",
        marginTop: 16,
        paddingTop: 16,
      }}
    >
      <Text
        style={{
          fontSize: 12,
          color: "#9CA3AF",
          marginBottom: 4,
        }}
      >
        智能衣橱 v1.0.0
      </Text>
      <Text
        style={{
          fontSize: 11,
          color: "#9CA3AF",
          textAlign: "center",
        }}
      >
        让AI帮你打造完美搭配
      </Text>
    </Animated.View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.4)",
        }}
        onPress={onClose}
        activeOpacity={1}
      />

      <Animated.View
        entering={SlideInLeft}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          right: 0,
          backgroundColor: "#FFFFFF",
          paddingTop: insets.top,
        }}
      >
        <StatusBar style="dark" />

        <ScrollView showsVerticalScrollIndicator={false}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingHorizontal: 16,
              paddingVertical: 16,
              borderBottomWidth: 1,
              borderBottomColor: "#E5E7EB",
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: "#111827",
                  marginBottom: 4,
                }}
              >
                功能菜单
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={{
                backgroundColor: "#F3F4F6",
                padding: 8,
                borderRadius: 8,
              }}
            >
              <X size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <Animated.View
            entering={FadeIn.delay(100)}
            style={{
              padding: 16,
              borderBottomWidth: 1,
              borderBottomColor: "#E5E7EB",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <View
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  backgroundColor: "#F59E0B",
                  justifyContent: "center",
                  alignItems: "center",
                  marginRight: 12,
                }}
              >
                <User size={30} color="#FFFFFF" />
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "600",
                    color: "#111827",
                    marginBottom: 2,
                  }}
                >
                  时尚达人
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <Star size={14} color="#F59E0B" fill="#F59E0B" />
                  <Text
                    style={{
                      fontSize: 12,
                      color: "#F59E0B",
                      fontWeight: "500",
                      marginLeft: 4,
                    }}
                  >
                    时尚新手
                  </Text>
                </View>
              </View>
            </View>

            <View
              style={{
                flexDirection: "row",
                marginTop: 12,
                backgroundColor: "#F9FAFB",
                borderRadius: 12,
                padding: 12,
              }}
            >
              <View style={{ flex: 1, alignItems: "center" }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "bold",
                    color: "#111827",
                    marginBottom: 2,
                  }}
                >
                  0
                </Text>
                <Text
                  style={{
                    fontSize: 11,
                    color: "#6B7280",
                  }}
                >
                  衣物
                </Text>
              </View>

              <View style={{ flex: 1, alignItems: "center" }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "bold",
                    color: "#111827",
                    marginBottom: 2,
                  }}
                >
                  0
                </Text>
                <Text
                  style={{
                    fontSize: 11,
                    color: "#6B7280",
                  }}
                >
                  收藏
                </Text>
              </View>

              <View style={{ flex: 1, alignItems: "center" }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "bold",
                    color: "#111827",
                    marginBottom: 2,
                  }}
                >
                  0
                </Text>
                <Text
                  style={{
                    fontSize: 11,
                    color: "#6B7280",
                  }}
                >
                  试衣
                </Text>
              </View>
            </View>
          </Animated.View>

          <View style={{ paddingTop: 16 }}>
            <Text
              style={{
                paddingHorizontal: 16,
                fontSize: 14,
                fontWeight: "600",
                color: "#6B7280",
                marginBottom: 8,
              }}
            >
              主要功能
            </Text>
            {menuItems.map(renderMenuItem)}
          </View>

          <View style={{ paddingTop: 24, paddingBottom: 32 }}>
            <Text
              style={{
                paddingHorizontal: 16,
                fontSize: 14,
                fontWeight: "600",
                color: "#6B7280",
                marginBottom: 8,
              }}
            >
              设置
            </Text>
            {settingsItems.map(renderSettingsItem)}
          </View>

          {renderAppInfo()}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}
