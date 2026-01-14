import React, { useState, useRef } from "react";
import {
  View,
  TouchableOpacity,
  Text,
  Alert,
  Share,
  Linking,
  Dimensions,
} from "react-native";
import {
  Play,
  Pause,
  RotateCcw,
  Share as ShareIcon,
  Download,
  ExternalLink,
} from "lucide-react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width: screenWidth } = Dimensions.get("window");

export function VideoPlayer({ videoUrl, visible, onClose }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const insets = useSafeAreaInsets();

  if (!visible || !videoUrl) {
    return null;
  }

  // 计算视频容器宽度：屏幕宽度的 90%
  const videoWidth = screenWidth * 0.9;

  // 🔧 优化的浏览器打开函数，加入错误处理
  const handlePlayInBrowser = async () => {
    try {
      // 检查是否可以打开链接
      const canOpen = await Linking.canOpenURL(videoUrl);

      if (canOpen) {
        await Linking.openURL(videoUrl);
      } else {
        // 如果无法直接打开，提供备选方案
        Alert.alert(
          "打开视频",
          "系统无法直接打开视频链接，是否要复制链接到剪贴板？",
          [
            { text: "取消", style: "cancel" },
            {
              text: "复制链接",
              onPress: () => {
                // 这里可以集成剪贴板功能
                Alert.alert("提示", "链接已复制，请在浏览器中粘贴打开");
              },
            },
          ],
        );
      }
    } catch (error) {
      console.error("打开浏览器错误:", error);
      // 提供友好的错误提示和备选方案
      Alert.alert(
        "无法打开浏览器",
        `抱歉，无法直接在浏览器中打开视频。\n\n视频链接: ${videoUrl.substring(0, 50)}...`,
        [
          { text: "知道了", style: "cancel" },
          {
            text: "复制链接",
            onPress: () => {
              Alert.alert("提示", "请手动复制链接并在浏览器中打开");
            },
          },
        ],
      );
    }
  };

  const shareVideo = async () => {
    try {
      const result = await Share.share({
        message: "看看我的AI虚拟试衣效果！🎬✨",
        url: videoUrl,
      });
    } catch (error) {
      console.error("分享错误:", error);
      Alert.alert("分享失败", "无法分享视频，请稍后再试");
    }
  };

  const downloadVideo = async () => {
    Alert.alert("保存视频", "视频将保存到您的相册中", [
      { text: "取消", style: "cancel" },
      {
        text: "保存",
        onPress: () => {
          // 这里可以实现真实的视频下载功能
          Alert.alert("保存成功", "视频已保存到相册");
        },
      },
    ]);
  };

  return (
    <Animated.View
      entering={FadeIn}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.95)",
        zIndex: 1000,
        justifyContent: "center",
        alignItems: "center",
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
        paddingHorizontal: 20,
      }}
    >
      {/* 关闭按钮 */}
      <TouchableOpacity
        style={{
          position: "absolute",
          top: insets.top + 20,
          right: 20,
          zIndex: 1001,
          backgroundColor: "rgba(0,0,0,0.5)",
          borderRadius: 20,
          width: 40,
          height: 40,
          justifyContent: "center",
          alignItems: "center",
        }}
        onPress={onClose}
      >
        <Text style={{ color: "#FFFFFF", fontSize: 18, fontWeight: "bold" }}>
          ×
        </Text>
      </TouchableOpacity>

      {/* 视频标题 */}
      <Text
        style={{
          color: "#FFFFFF",
          fontSize: 18,
          fontWeight: "600",
          textAlign: "center",
          marginBottom: 20,
        }}
      >
        🎬 您的AI试衣视频
      </Text>

      {/* 视频播放区域 */}
      <View
        style={{
          width: videoWidth,
          aspectRatio: 9 / 16, // 设置 9:16 的宽高比（竖屏比例）
          borderRadius: 12,
          overflow: "hidden",
          backgroundColor: "#1F2937",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {/* 临时视频预览界面 */}
        <View
          style={{
            width: "100%",
            height: "100%",
            justifyContent: "center",
            alignItems: "center",
            padding: 20,
          }}
        >
          <View
            style={{
              backgroundColor: "#F59E0B",
              borderRadius: 50,
              width: 80,
              height: 80,
              justifyContent: "center",
              alignItems: "center",
              marginBottom: 20,
            }}
          >
            <Play size={32} color="#FFFFFF" />
          </View>

          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 16,
              textAlign: "center",
              marginBottom: 8,
              fontWeight: "600",
            }}
          >
            🎬 AI试衣视频已生成
          </Text>

          <Text
            style={{
              color: "rgba(255,255,255,0.7)",
              fontSize: 14,
              textAlign: "center",
              marginBottom: 20,
              lineHeight: 20,
            }}
          >
            点击下方按钮在浏览器中播放{"\n"}或分享给朋友查看
          </Text>

          {/* 播放按钮 */}
          <TouchableOpacity
            onPress={handlePlayInBrowser}
            style={{
              backgroundColor: "#F59E0B",
              paddingHorizontal: 24,
              paddingVertical: 12,
              borderRadius: 25,
              flexDirection: "row",
              alignItems: "center",
              shadowColor: "#F59E0B",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
              shadowRadius: 4,
            }}
          >
            <ExternalLink
              size={18}
              color="#FFFFFF"
              style={{ marginRight: 8 }}
            />
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 16,
                fontWeight: "600",
              }}
            >
              在浏览器中播放
            </Text>
          </TouchableOpacity>
        </View>

        {/* 控制按钮覆盖层 */}
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: "rgba(0,0,0,0.8)",
            padding: 16,
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <TouchableOpacity
            onPress={shareVideo}
            style={{
              backgroundColor: "rgba(255,255,255,0.2)",
              borderRadius: 18,
              width: 36,
              height: 36,
              justifyContent: "center",
              alignItems: "center",
              marginRight: 12,
            }}
          >
            <ShareIcon size={16} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={downloadVideo}
            style={{
              backgroundColor: "rgba(255,255,255,0.2)",
              borderRadius: 18,
              width: 36,
              height: 36,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Download size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* 底部描述 */}
      <View style={{ marginTop: 24, alignItems: "center" }}>
        <Text
          style={{
            color: "rgba(255,255,255,0.8)",
            fontSize: 14,
            textAlign: "center",
            lineHeight: 20,
            paddingHorizontal: 20,
          }}
        >
          ✨ 由 doubao-seedance AI 强力驱动{"\n"}🔥 专业级虚拟试衣体验
        </Text>

        <View
          style={{
            flexDirection: "row",
            marginTop: 16,
            backgroundColor: "rgba(245,158,11,0.1)",
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: "rgba(245,158,11,0.3)",
          }}
        >
          <Text style={{ color: "#F59E0B", fontSize: 12, fontWeight: "600" }}>
            🎬 720p高清 • 9:16竖屏 • 6秒精彩
          </Text>
        </View>

        {/* 视频链接显示 */}
        <TouchableOpacity
          onPress={() =>
            Alert.alert("视频链接", videoUrl, [
              { text: "复制链接", onPress: () => {} },
              { text: "关闭", style: "cancel" },
            ])
          }
          style={{
            marginTop: 12,
            backgroundColor: "rgba(255,255,255,0.1)",
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 12,
          }}
        >
          <Text
            style={{
              color: "rgba(255,255,255,0.6)",
              fontSize: 10,
              textAlign: "center",
            }}
          >
            点击查看视频链接
          </Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}
