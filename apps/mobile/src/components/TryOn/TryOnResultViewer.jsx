import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Dimensions,
  Alert,
  Share,
  ScrollView,
  Linking,
} from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ArrowLeft,
  Download,
  Star,
  Share2,
  MoreVertical,
  Grid3x3,
} from "lucide-react-native";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInRight,
} from "react-native-reanimated";
import * as Clipboard from "expo-clipboard";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// 🎬 计算试衣结果图片显示尺寸（9:16 竖屏比例）
// 宽度固定为屏幕宽度的 90%
const RESULT_IMAGE_WIDTH = SCREEN_WIDTH * 0.9;

export function TryOnResultViewer({ visible, results, onClose }) {
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showThumbnails, setShowThumbnails] = useState(false);
  const scrollViewRef = useRef(null);

  if (!visible || !results || results.length === 0) {
    return null;
  }

  const currentResult = results[currentIndex];

  // 保存/下载图片
  const handleSaveImage = async () => {
    Alert.alert(
      "保存试衣效果",
      "请选择保存方式",
      [
        {
          text: "复制图片链接",
          onPress: async () => {
            await Clipboard.setStringAsync(currentResult.resultUrl);
            Alert.alert("已复制", "图片链接已复制到剪贴板");
          },
        },
        {
          text: "在浏览器中打开",
          onPress: () => {
            Linking.openURL(currentResult.resultUrl);
          },
        },
        { text: "取消", style: "cancel" },
      ],
      { cancelable: true },
    );
  };

  // 分享图片
  const handleShareImage = async () => {
    try {
      await Share.share({
        message: `看看我的AI虚拟试衣效果！\n\n${currentResult.clothingName}\n\n${currentResult.resultUrl}`,
        url: currentResult.resultUrl,
      });
    } catch (error) {
      console.error("分享失败:", error);
      Alert.alert("分享失败", "无法分享图片，请稍后重试");
    }
  };

  // 收藏功能（待实现）
  const handleToggleFavorite = () => {
    Alert.alert("提示", "收藏功能即将上线，敬请期待！");
  };

  // 更多操作
  const handleMoreOptions = () => {
    Alert.alert(
      "更多操作",
      "选择操作",
      [
        {
          text: "查看原图",
          onPress: () => {
            Linking.openURL(currentResult.resultUrl);
          },
        },
        {
          text: "查看原始衣物",
          onPress: () => {
            Linking.openURL(currentResult.clothingImage);
          },
        },
        {
          text: "复制图片链接",
          onPress: async () => {
            await Clipboard.setStringAsync(currentResult.resultUrl);
            Alert.alert("已复制", "图片链接已复制到剪贴板");
          },
        },
        { text: "取消", style: "cancel" },
      ],
      { cancelable: true },
    );
  };

  // 切换到指定索引
  const handleSelectThumbnail = (index) => {
    setCurrentIndex(index);
    setShowThumbnails(false);

    // 滚动到对应位置
    scrollViewRef.current?.scrollTo({
      x: index * SCREEN_WIDTH,
      animated: true,
    });
  };

  // 左右滑动切换
  const handleScroll = (event) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);
    if (index !== currentIndex && index >= 0 && index < results.length) {
      setCurrentIndex(index);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      presentationStyle="fullScreen"
      statusBarTranslucent
    >
      <View style={{ flex: 1, backgroundColor: "#000000" }}>
        {/* 主图区域 - 可左右滑动 */}
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleScroll}
          scrollEventThrottle={16}
        >
          {results.map((result, index) => (
            <View
              key={result.taskId}
              style={{
                width: SCREEN_WIDTH,
                height: SCREEN_HEIGHT,
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "#000000",
              }}
            >
              <View
                style={{
                  width: RESULT_IMAGE_WIDTH,
                  aspectRatio: 9 / 16, // 使用与换衣前一致的 9:16 竖屏比例
                  borderRadius: 12,
                  overflow: "hidden",
                }}
              >
                <Image
                  source={{ uri: result.resultUrl }}
                  style={{
                    width: "100%",
                    height: "100%",
                  }}
                  contentFit="cover"
                  transition={200}
                />
              </View>
            </View>
          ))}
        </ScrollView>

        {/* 左上角返回按钮 */}
        <Animated.View
          entering={FadeIn.delay(200)}
          style={{
            position: "absolute",
            top: insets.top + 16,
            left: 20,
            zIndex: 10,
          }}
        >
          <TouchableOpacity
            onPress={onClose}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: "rgba(248,248,248,0.3)",
              justifyContent: "center",
              alignItems: "center",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.15,
              shadowRadius: 8,
              borderWidth: 1,
              borderColor: "rgba(255,255,255,0.3)",
            }}
          >
            <ArrowLeft size={20} color="#FFFFFF" strokeWidth={2.5} />
          </TouchableOpacity>
        </Animated.View>

        {/* 右侧功能按钮组 */}
        <Animated.View
          entering={SlideInRight.delay(300)}
          style={{
            position: "absolute",
            right: 20,
            bottom: insets.bottom + 120,
            zIndex: 10,
            gap: 12,
          }}
        >
          {/* 保存按钮 */}
          <TouchableOpacity
            onPress={handleSaveImage}
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: "rgba(248,248,248,0.3)",
              justifyContent: "center",
              alignItems: "center",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.15,
              shadowRadius: 6,
              borderWidth: 1,
              borderColor: "rgba(255,255,255,0.3)",
            }}
          >
            <Download size={20} color="#FFFFFF" strokeWidth={2} />
          </TouchableOpacity>

          {/* 收藏按钮 */}
          <TouchableOpacity
            onPress={handleToggleFavorite}
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: "rgba(248,248,248,0.3)",
              justifyContent: "center",
              alignItems: "center",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.15,
              shadowRadius: 6,
              borderWidth: 1,
              borderColor: "rgba(255,255,255,0.3)",
            }}
          >
            <Star size={20} color="#FFFFFF" strokeWidth={2} />
          </TouchableOpacity>

          {/* 分享按钮 */}
          <TouchableOpacity
            onPress={handleShareImage}
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: "rgba(248,248,248,0.3)",
              justifyContent: "center",
              alignItems: "center",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.15,
              shadowRadius: 6,
              borderWidth: 1,
              borderColor: "rgba(255,255,255,0.3)",
            }}
          >
            <Share2 size={20} color="#FFFFFF" strokeWidth={2} />
          </TouchableOpacity>

          {/* 更多选项按钮 */}
          <TouchableOpacity
            onPress={handleMoreOptions}
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: "rgba(248,248,248,0.3)",
              justifyContent: "center",
              alignItems: "center",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.15,
              shadowRadius: 6,
              borderWidth: 1,
              borderColor: "rgba(255,255,255,0.3)",
            }}
          >
            <MoreVertical size={20} color="#FFFFFF" strokeWidth={2} />
          </TouchableOpacity>
        </Animated.View>

        {/* 底部缩略图导航（多张时显示） */}
        {results.length > 1 && (
          <Animated.View
            entering={FadeIn.delay(400)}
            style={{
              position: "absolute",
              bottom: insets.bottom + 20,
              left: 20,
              right: 100,
              zIndex: 10,
            }}
          >
            <TouchableOpacity
              onPress={() => setShowThumbnails(!showThumbnails)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "rgba(248,248,248,0.3)",
                borderRadius: 20,
                paddingVertical: 8,
                paddingHorizontal: 14,
                alignSelf: "flex-start",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.15,
                shadowRadius: 6,
                borderWidth: 1,
                borderColor: "rgba(255,255,255,0.3)",
              }}
            >
              <Grid3x3 size={14} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 13,
                  fontWeight: "600",
                }}
              >
                {currentIndex + 1} / {results.length}
              </Text>
            </TouchableOpacity>

            {/* 缩略图网格 */}
            {showThumbnails && (
              <Animated.View
                entering={FadeIn}
                exiting={FadeOut}
                style={{
                  marginTop: 12,
                  backgroundColor: "rgba(248,248,248,0.4)",
                  borderRadius: 12,
                  padding: 12,
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 8,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.15,
                  shadowRadius: 8,
                  borderWidth: 1,
                  borderColor: "rgba(255,255,255,0.3)",
                }}
              >
                {results.map((result, index) => (
                  <TouchableOpacity
                    key={result.taskId}
                    onPress={() => handleSelectThumbnail(index)}
                    style={{
                      width: 54,
                      height: 72,
                      borderRadius: 8,
                      overflow: "hidden",
                      borderWidth: index === currentIndex ? 2 : 1,
                      borderColor:
                        index === currentIndex ? "#3B82F6" : "rgba(0,0,0,0.15)",
                    }}
                  >
                    <Image
                      source={{ uri: result.resultUrl }}
                      style={{ width: "100%", height: "100%" }}
                      contentFit="cover"
                    />
                    {index === currentIndex && (
                      <View
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          backgroundColor: "rgba(59,130,246,0.2)",
                        }}
                      />
                    )}
                  </TouchableOpacity>
                ))}
              </Animated.View>
            )}
          </Animated.View>
        )}

        {/* 页面指示器（小圆点） - 仅在多张时显示 */}
        {results.length > 1 && (
          <View
            style={{
              position: "absolute",
              top: insets.top + 80,
              left: 0,
              right: 0,
              flexDirection: "row",
              justifyContent: "center",
              gap: 6,
              zIndex: 10,
            }}
          >
            {results.map((_, index) => (
              <View
                key={index}
                style={{
                  width: index === currentIndex ? 20 : 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor:
                    index === currentIndex
                      ? "#FFFFFF"
                      : "rgba(255,255,255,0.4)",
                }}
              />
            ))}
          </View>
        )}
      </View>
    </Modal>
  );
}
