import React, { useRef, useEffect } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import {
  shouldUseGradientBackground,
  getSmartBackground,
} from "@/utils/wardrobe/backgroundUtils";

/**
 * 为抠图提供美观渐变背景的组件
 * 智能检测是否为抠图，并应用相应的背景美化
 */
export function GradientImageBackground({
  item,
  displayImageUrl,
  hasProcessedImage,
  style,
  imageStyle,
  contentFit = "cover",
  children,
  customBackground = null,
  forceGradient = false,
}) {
  // 🔒 跟踪组件挂载状态，防止卸载后的回调导致闪退
  const isMountedRef = useRef(true);
  
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // 🔍 增强的抠图检测逻辑
  const shouldUseGradient =
    forceGradient || hasProcessedImage || shouldUseGradientBackground(item);

  // 🎯 修复：为所有抠图统一使用淡灰色背景
  const backgroundScheme = hasProcessedImage
    ? {
        name: "统一淡灰色背景",
        colors: ["#F8F9FA", "#F8F9FA"], // 统一的淡灰色背景
        description: "专为抠图优化的中性背景",
      }
    : customBackground || getSmartBackground(item);

  // 📊 添加详细的调试信息
  console.log(`🌈 [GradientBG] Item ${item?.id} analysis:`, {
    itemName: item?.name,
    hasProcessedImage,
    processedImageUrl: item?.processed_image_url,
    backgroundRemovalUrl: item?.background_removal?.processed_image_url,
    shouldUseGradient,
    backgroundScheme: backgroundScheme.name,
    displayImageUrl,
    forceGradient,
    usingUniformBackground: hasProcessedImage,
  });

  // 如果不应该使用渐变背景，使用常规显示
  if (!shouldUseGradient) {
    console.log(`📷 [GradientBG] Using regular display for item ${item?.id}`);
    // 🔒 验证 URL 有效性
    const isValidUrl = displayImageUrl && 
      typeof displayImageUrl === 'string' && 
      (displayImageUrl.startsWith('http://') || displayImageUrl.startsWith('https://') || displayImageUrl.startsWith('file://'));
    
    return (
      <View style={style}>
        {isValidUrl ? (
          <Image
            source={{ uri: displayImageUrl }}
            style={[{ width: "100%", height: "100%" }, imageStyle]}
            contentFit={contentFit}
            transition={200}
            onLoad={() => {
              // 🔒 检查组件是否仍挂载
              if (!isMountedRef.current) return;
              console.log(
                `✅ [GradientBG] Regular image loaded: ${displayImageUrl}`,
              );
            }}
            onError={(error) => {
              // 🔒 检查组件是否仍挂载
              if (!isMountedRef.current) return;
              console.log(`❌ [GradientBG] Regular image error:`, error);
              // 防止图片加载错误导致闪退
              if (error && typeof error.preventDefault === 'function') {
                error.preventDefault();
              }
            }}
          />
        ) : (
          <View
            style={[
              {
                width: "100%",
                height: "100%",
                backgroundColor: "#F3F4F6",
                justifyContent: "center",
                alignItems: "center",
              },
              imageStyle,
            ]}
          >
            {children}
          </View>
        )}
      </View>
    );
  }

  // 🌈 使用渐变背景增强抠图显示效果
  console.log(
    `✨ [GradientBG] Applying ${backgroundScheme.name} gradient for item ${item?.id}`,
  );

  // 🔒 验证 URL 有效性
  const isValidUrl = displayImageUrl && 
    typeof displayImageUrl === 'string' && 
    (displayImageUrl.startsWith('http://') || displayImageUrl.startsWith('https://') || displayImageUrl.startsWith('file://'));

  return (
    <View style={style}>
      {isValidUrl ? (
        <View style={{ width: "100%", height: "100%", position: "relative" }}>
          {/* 🌈 美观的渐变背景层 - 抠图统一使用淡灰色 */}
          <LinearGradient
            colors={backgroundScheme.colors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: style?.borderRadius || 0,
            }}
          />

          {/* 🎯 抠图叠加层 */}
          <Image
            source={{ uri: displayImageUrl }}
            style={[
              {
                width: "100%",
                height: "100%",
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
              },
              imageStyle,
            ]}
            contentFit={hasProcessedImage ? "contain" : contentFit} // 抠图使用contain以显示完整轮廓
            transition={200}
            onLoad={() => {
              // 🔒 检查组件是否仍挂载
              if (!isMountedRef.current) return;
              console.log(
                `✨ [GradientBG] ${hasProcessedImage ? "Processed" : "Regular"} image loaded with ${backgroundScheme.name} background:`,
                displayImageUrl,
              );
            }}
            onError={(error) => {
              // 🔒 检查组件是否仍挂载
              if (!isMountedRef.current) return;
              console.log(`❌ [GradientBG] Image load error:`, error);
              // 防止图片加载错误导致闪退
              if (error && typeof error.preventDefault === 'function') {
                error.preventDefault();
              }
            }}
          />

          {/* 附加内容层 */}
          {children && (
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 2,
              }}
            >
              {children}
            </View>
          )}
        </View>
      ) : (
        // 无图片时的渐变背景占位
        <LinearGradient
          colors={backgroundScheme.colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            {
              width: "100%",
              height: "100%",
              justifyContent: "center",
              alignItems: "center",
              borderRadius: style?.borderRadius || 0,
            },
            imageStyle,
          ]}
        >
          {children}
        </LinearGradient>
      )}
    </View>
  );
}

/**
 * 抠图专用的简化版组件
 * 专门为已确认的抠图提供最佳显示效果
 */
export function ProcessedImageWithGradient({
  item,
  imageUrl,
  style,
  imageStyle,
  customBackground = null,
  showBackgroundInfo = false,
}) {
  // 🎯 修复：抠图专用组件统一使用淡灰色背景
  const backgroundScheme = customBackground || {
    name: "统一淡灰色背景",
    colors: ["#F8F9FA", "#F8F9FA"], // 统一的淡灰色背景
    description: "专为抠图优化的中性背景",
  };

  return (
    <View style={style}>
      <View style={{ width: "100%", height: "100%", position: "relative" }}>
        {/* 🌈 统一淡灰色背景 */}
        <LinearGradient
          colors={backgroundScheme.colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            borderRadius: style?.borderRadius || 0,
          }}
        />

        {/* 🎯 抠图显示 */}
        <Image
          source={{ uri: imageUrl }}
          style={[
            {
              width: "100%",
              height: "100%",
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            },
            imageStyle,
          ]}
          contentFit="contain"
          transition={200}
          onLoad={() => {
            console.log(
              `✨ [ProcessedImage] Displayed with ${backgroundScheme.name} background`,
            );
          }}
        />

        {/* 📊 背景信息提示（调试用） */}
        {showBackgroundInfo && (
          <View
            style={{
              position: "absolute",
              bottom: 4,
              left: 4,
              backgroundColor: "rgba(0,0,0,0.5)",
              borderRadius: 4,
              paddingHorizontal: 6,
              paddingVertical: 2,
            }}
          >
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 8,
                fontWeight: "500",
              }}
            >
              {backgroundScheme.name}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

/**
 * 背景预览组件 - 用于用户选择背景
 */
export function BackgroundPreview({
  backgroundScheme,
  isSelected = false,
  onSelect = null,
  size = 40,
}) {
  return (
    <TouchableOpacity
      style={{
        width: size,
        height: size,
        borderRadius: size / 4,
        overflow: "hidden",
        borderWidth: isSelected ? 3 : 1,
        borderColor: isSelected ? "#3B82F6" : "#E5E7EB",
        marginHorizontal: 4,
      }}
      onPress={() => onSelect && onSelect(backgroundScheme)}
    >
      <LinearGradient
        colors={backgroundScheme.colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {isSelected && (
          <View
            style={{
              backgroundColor: "rgba(255,255,255,0.9)",
              borderRadius: 10,
              padding: 2,
            }}
          >
            <Text style={{ fontSize: 8, color: "#3B82F6" }}>✓</Text>
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}
