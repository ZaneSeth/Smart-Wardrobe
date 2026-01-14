import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  Dimensions,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { Image } from "expo-image";
import {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedGestureHandler,
  runOnJS,
  withSpring,
} from "react-native-reanimated";
import {
  PanGestureHandler,
  PinchGestureHandler,
  RotationGestureHandler,
  State,
  TapGestureHandler,
} from "react-native-gesture-handler";
import {
  ArrowLeft,
  Save,
  RotateCcw,
  Download,
  Layers,
  Move,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Trash2,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInUp, FadeInDown } from "react-native-reanimated";
import { useSkiaRenderer } from "../../utils/outfits/useSkiaRenderer";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const CANVAS_WIDTH = SCREEN_WIDTH - 40;
const CANVAS_HEIGHT = SCREEN_HEIGHT * 0.5;

/**
 * 🎯 可拖拽衣物组件
 */
function DraggableClothingItem({
  item,
  isSelected,
  onSelect,
  onUpdate,
  canvasWidth,
  canvasHeight,
}) {
  // 位置和变换状态
  const translateX = useSharedValue(item.position_x || 0);
  const translateY = useSharedValue(item.position_y || 0);
  const scale = useSharedValue(item.scale_factor || 1);
  const rotation = useSharedValue(item.rotation || 0);

  // 手势状态
  const panRef = useRef();
  const pinchRef = useRef();
  const rotationRef = useRef();

  // 🎯 拖拽手势处理
  const panHandler = useAnimatedGestureHandler({
    onStart: (_, context) => {
      context.startX = translateX.value;
      context.startY = translateY.value;
      runOnJS(onSelect)(item.id);
    },
    onActive: (event, context) => {
      // 限制在画布范围内
      const newX = Math.max(
        0,
        Math.min(canvasWidth - 60, context.startX + event.translationX),
      );
      const newY = Math.max(
        0,
        Math.min(canvasHeight - 60, context.startY + event.translationY),
      );

      translateX.value = newX;
      translateY.value = newY;
    },
    onEnd: () => {
      runOnJS(onUpdate)({
        ...item,
        position_x: translateX.value,
        position_y: translateY.value,
        scale_factor: scale.value,
        rotation: rotation.value,
      });
    },
  });

  // 🎯 缩放手势处理
  const pinchHandler = useAnimatedGestureHandler({
    onStart: () => {
      runOnJS(onSelect)(item.id);
    },
    onActive: (event) => {
      const newScale = Math.max(0.5, Math.min(3, scale.value * event.scale));
      scale.value = newScale;
    },
    onEnd: () => {
      runOnJS(onUpdate)({
        ...item,
        position_x: translateX.value,
        position_y: translateY.value,
        scale_factor: scale.value,
        rotation: rotation.value,
      });
    },
  });

  // 🎯 旋转手势处理
  const rotationHandler = useAnimatedGestureHandler({
    onStart: () => {
      runOnJS(onSelect)(item.id);
    },
    onActive: (event) => {
      rotation.value = rotation.value + event.rotation;
    },
    onEnd: () => {
      runOnJS(onUpdate)({
        ...item,
        position_x: translateX.value,
        position_y: translateY.value,
        scale_factor: scale.value,
        rotation: rotation.value,
      });
    },
  });

  // 🎨 动画样式
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value },
        { rotate: `${rotation.value}rad` },
      ],
    };
  });

  // 🎯 获取显示图片URL（优先抠图后的图片）
  const getDisplayImageUrl = () => {
    return (
      item.processed_image_url ||
      item.background_removal?.processed_image_url ||
      item.image_url
    );
  };

  return (
    <PanGestureHandler
      ref={panRef}
      onGestureEvent={panHandler}
      simultaneousHandlers={[pinchRef, rotationRef]}
    >
      <Animated.View>
        <PinchGestureHandler
          ref={pinchRef}
          onGestureEvent={pinchHandler}
          simultaneousHandlers={[panRef, rotationRef]}
        >
          <Animated.View>
            <RotationGestureHandler
              ref={rotationRef}
              onGestureEvent={rotationHandler}
              simultaneousHandlers={[panRef, pinchRef]}
            >
              <Animated.View
                style={[
                  {
                    position: "absolute",
                    width: 60,
                    height: 60,
                    zIndex: isSelected ? 1000 : 1,
                  },
                  animatedStyle,
                ]}
              >
                {/* 选中边框 */}
                {isSelected && (
                  <View
                    style={{
                      position: "absolute",
                      top: -3,
                      left: -3,
                      right: -3,
                      bottom: -3,
                      borderWidth: 2,
                      borderColor: "#3B82F6",
                      borderStyle: "dashed",
                      borderRadius: 8,
                      zIndex: 1,
                    }}
                  />
                )}

                {/* 衣物图片 */}
                <View
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 8,
                    overflow: "hidden",
                    backgroundColor: "#FFFFFF",
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.15,
                    shadowRadius: 4,
                    elevation: 4,
                  }}
                >
                  {getDisplayImageUrl() ? (
                    <Image
                      source={{ uri: getDisplayImageUrl() }}
                      style={{ width: 60, height: 60 }}
                      contentFit="cover"
                      transition={200}
                    />
                  ) : (
                    <View
                      style={{
                        width: 60,
                        height: 60,
                        backgroundColor: item.color || "#E5E7EB",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <Text style={{ fontSize: 14, color: "#111827" }}>衣</Text>
                    </View>
                  )}
                </View>

                {/* 选中时的操作角标 */}
                {isSelected && (
                  <View
                    style={{
                      position: "absolute",
                      top: -8,
                      right: -8,
                      width: 16,
                      height: 16,
                      backgroundColor: "#3B82F6",
                      borderRadius: 8,
                      borderWidth: 2,
                      borderColor: "#FFFFFF",
                    }}
                  />
                )}
              </Animated.View>
            </RotationGestureHandler>
          </Animated.View>
        </PinchGestureHandler>
      </Animated.View>
    </PanGestureHandler>
  );
}

/**
 * 🎯 搭配编辑器主组件
 */
export default function OutfitEditor({ outfit, onBack, onSave }) {
  const insets = useSafeAreaInsets();
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [outfitItems, setOutfitItems] = useState(outfit?.items || []);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);

  // 🎨 Skia 渲染器
  const { exportOutfitImage, generatePreviewImage } = useSkiaRenderer();

  // 🎯 初始化衣物位置（如果是新搭配）
  useEffect(() => {
    if (outfit?.items) {
      const itemsWithPositions = outfit.items.map((item, index) => ({
        ...item,
        position_x: item.position_x ?? index * 70, // 默认水平排列
        position_y: item.position_y ?? 50,
        scale_factor: item.scale_factor ?? 1,
        rotation: item.rotation ?? 0,
      }));
      setOutfitItems(itemsWithPositions);
    }
  }, [outfit]);

  // 🎯 更新单个衣物状态
  const updateItem = useCallback((updatedItem) => {
    setOutfitItems((prev) =>
      prev.map((item) => (item.id === updatedItem.id ? updatedItem : item)),
    );
  }, []);

  // 🎯 保存搭配
  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch(`/api/outfits/${outfit.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...outfit,
          items: outfitItems.map((item) => ({
            clothing_item_id: item.id,
            position_x: item.position_x,
            position_y: item.position_y,
            scale_factor: item.scale_factor,
            rotation: item.rotation,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("保存失败");
      }

      Alert.alert("保存成功", "搭配已更新", [
        { text: "继续编辑", style: "default" },
        { text: "返回", onPress: onBack, style: "default" },
      ]);

      if (onSave) {
        onSave(outfitItems);
      }
    } catch (error) {
      console.error("Save error:", error);
      Alert.alert("保存失败", error.message);
    } finally {
      setSaving(false);
    }
  };

  // 🎯 导出搭配图片（使用Skia）
  const handleExport = async () => {
    if (outfitItems.length === 0) {
      Alert.alert("无法导出", "请先添加一些衣物到搭配中");
      return;
    }

    setExporting(true);
    try {
      console.log("🎨 Starting Skia export for outfit:", outfit?.name);
      console.log("📋 Items to export:", outfitItems.length);

      // 使用 Skia 导出高质量图片
      const result = await exportOutfitImage(outfitItems, {
        width: 800, // 高分辨率导出
        height: 1200,
        format: "png",
        quality: 1.0,
        filename: `outfit_${outfit?.name || "unnamed"}_${Date.now()}.png`,
      });

      if (result && result.success) {
        Alert.alert(
          "🎉 导出成功",
          `搭配图片已保存到缓存\n文件: ${result.filename}\n尺寸: ${result.width}x${result.height}`,
          [
            { text: "太棒了！", style: "default" },
            {
              text: "查看位置",
              onPress: () => {
                Alert.alert("文件位置", `已保存到设备缓存:\n${result.uri}`);
              },
            },
          ],
        );
      } else {
        throw new Error("导出失败：未知错误");
      }
    } catch (error) {
      console.error("❌ Skia export error:", error);
      Alert.alert(
        "导出失败",
        `错误信息: ${error.message}\n\n这可能是由于：\n• 图片加载失败\n• Skia 渲染出错\n• 文件系统权限问题`,
      );
    } finally {
      setExporting(false);
    }
  };

  // 🎯 重置选中衣物位置
  const resetSelectedItem = () => {
    if (selectedItemId) {
      const item = outfitItems.find((i) => i.id === selectedItemId);
      if (item) {
        updateItem({
          ...item,
          position_x: 0,
          position_y: 50,
          scale_factor: 1,
          rotation: 0,
        });
      }
    }
  };

  // 🎯 删除选中衣物
  const removeSelectedItem = () => {
    if (selectedItemId) {
      Alert.alert("确认删除", "是否要从搭配中移除这件衣物？", [
        { text: "取消", style: "cancel" },
        {
          text: "删除",
          style: "destructive",
          onPress: () => {
            setOutfitItems((prev) =>
              prev.filter((item) => item.id !== selectedItemId),
            );
            setSelectedItemId(null);
          },
        },
      ]);
    }
  };

  const selectedItem = outfitItems.find((item) => item.id === selectedItemId);

  return (
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <StatusBar style="dark" />

      {/* 🎯 顶部工具栏 */}
      <View
        style={{
          paddingTop: insets.top + 10,
          paddingHorizontal: 20,
          paddingBottom: 15,
          backgroundColor: "#FFFFFF",
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 4,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* 左侧：返回按钮 */}
          <TouchableOpacity
            onPress={onBack}
            style={{
              padding: 8,
              backgroundColor: "#F3F4F6",
              borderRadius: 12,
            }}
          >
            <ArrowLeft size={20} color="#374151" />
          </TouchableOpacity>

          {/* 中间：标题 */}
          <View style={{ flex: 1, alignItems: "center", marginHorizontal: 16 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: "#111827",
              }}
            >
              编辑搭配
            </Text>
            <Text
              style={{
                fontSize: 13,
                color: "#6B7280",
                marginTop: 2,
              }}
            >
              {outfit?.name} • {outfitItems.length}件衣物
            </Text>
          </View>

          {/* 右侧：操作按钮 */}
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              onPress={handleSave}
              disabled={saving}
              style={{
                padding: 8,
                backgroundColor: "#10B981",
                borderRadius: 12,
                opacity: saving ? 0.6 : 1,
              }}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Save size={20} color="#FFFFFF" />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleExport}
              disabled={exporting}
              style={{
                padding: 8,
                backgroundColor: "#3B82F6",
                borderRadius: 12,
                opacity: exporting ? 0.6 : 1,
              }}
            >
              {exporting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Download size={20} color="#FFFFFF" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 🎯 画布区域 */}
      <View style={{ flex: 1, padding: 20 }}>
        <View
          style={{
            width: CANVAS_WIDTH,
            height: CANVAS_HEIGHT,
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            borderWidth: 2,
            borderColor: "#E5E7EB",
            borderStyle: "dashed",
            position: "relative",
            overflow: "hidden",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 4,
          }}
        >
          {/* 画布背景网格 */}
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              opacity: 0.1,
            }}
          >
            {/* 这里可以添加网格背景 */}
          </View>

          {/* 画布提示 */}
          {outfitItems.length === 0 && (
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Layers size={48} color="#9CA3AF" />
              <Text
                style={{
                  fontSize: 16,
                  color: "#9CA3AF",
                  textAlign: "center",
                  marginTop: 16,
                }}
              >
                空搭配{"\n"}添加一些衣物开始编辑
              </Text>
            </View>
          )}

          {/* 🎯 渲染所有衣物 */}
          {outfitItems.map((item) => (
            <DraggableClothingItem
              key={item.id}
              item={item}
              isSelected={selectedItemId === item.id}
              onSelect={setSelectedItemId}
              onUpdate={updateItem}
              canvasWidth={CANVAS_WIDTH}
              canvasHeight={CANVAS_HEIGHT}
            />
          ))}
        </View>
      </View>

      {/* 🎯 底部控制面板 */}
      {selectedItem && (
        <Animated.View
          entering={FadeInUp}
          style={{
            backgroundColor: "#FFFFFF",
            paddingHorizontal: 20,
            paddingTop: 16,
            paddingBottom: insets.bottom + 16,
            borderTopWidth: 1,
            borderTopColor: "#E5E7EB",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 8,
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontWeight: "600",
              color: "#111827",
              marginBottom: 12,
              textAlign: "center",
            }}
          >
            已选中: {selectedItem.name}
          </Text>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-around",
              gap: 12,
            }}
          >
            {/* 重置位置 */}
            <TouchableOpacity
              onPress={resetSelectedItem}
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                paddingVertical: 12,
                backgroundColor: "#F3F4F6",
                borderRadius: 12,
                gap: 6,
              }}
            >
              <RotateCcw size={16} color="#6B7280" />
              <Text
                style={{ fontSize: 14, color: "#6B7280", fontWeight: "600" }}
              >
                重置
              </Text>
            </TouchableOpacity>

            {/* 删除 */}
            <TouchableOpacity
              onPress={removeSelectedItem}
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                paddingVertical: 12,
                backgroundColor: "#FEF2F2",
                borderRadius: 12,
                gap: 6,
              }}
            >
              <Trash2 size={16} color="#DC2626" />
              <Text
                style={{ fontSize: 14, color: "#DC2626", fontWeight: "600" }}
              >
                移除
              </Text>
            </TouchableOpacity>
          </View>

          {/* 参数显示 */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginTop: 12,
              paddingTop: 12,
              borderTopWidth: 1,
              borderTopColor: "#F3F4F6",
            }}
          >
            <Text style={{ fontSize: 12, color: "#9CA3AF" }}>
              位置: {Math.round(selectedItem.position_x)},{" "}
              {Math.round(selectedItem.position_y)}
            </Text>
            <Text style={{ fontSize: 12, color: "#9CA3AF" }}>
              缩放: {(selectedItem.scale_factor || 1).toFixed(2)}x
            </Text>
            <Text style={{ fontSize: 12, color: "#9CA3AF" }}>
              旋转: {Math.round(((selectedItem.rotation || 0) * 180) / Math.PI)}
              °
            </Text>
          </View>
        </Animated.View>
      )}

      {/* 空状态时的操作提示 */}
      {!selectedItem && outfitItems.length > 0 && (
        <View
          style={{
            backgroundColor: "#FFFFFF",
            paddingHorizontal: 20,
            paddingVertical: 12,
            paddingBottom: insets.bottom + 12,
            borderTopWidth: 1,
            borderTopColor: "#E5E7EB",
          }}
        >
          <Text
            style={{
              fontSize: 14,
              color: "#6B7280",
              textAlign: "center",
            }}
          >
            💡 点击衣物开始编辑 • 拖拽移动 • 双指缩放旋转
          </Text>
        </View>
      )}
    </View>
  );
}
