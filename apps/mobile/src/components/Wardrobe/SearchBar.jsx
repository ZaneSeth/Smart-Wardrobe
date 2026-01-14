import React, { useState, useEffect, useRef } from "react";
import { View, TextInput, TouchableOpacity, Text } from "react-native";
import { Search, X, Mic } from "lucide-react-native";

export function SearchBar({
  onSearchChange,
  placeholder = "搜索品牌、名称、颜色等...",
  autoFocus = false,
  searchResultCount = null,
}) {
  const [searchText, setSearchText] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  // 🔥 使用 ref 存储回调函数，避免 useEffect 频繁触发
  const onSearchChangeRef = useRef(onSearchChange);

  // 🔥 保持 ref 更新为最新的回调函数
  useEffect(() => {
    onSearchChangeRef.current = onSearchChange;
  }, [onSearchChange]);

  // 🔥 优化：增加防抖时间到 1000ms（1秒），给用户更充足的输入时间
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      // 🔥 通过 ref 调用回调，避免依赖不稳定的函数引用
      if (onSearchChangeRef.current) {
        console.log("🔍 Triggering search after 1s delay:", searchText);
        onSearchChangeRef.current(searchText);
      }
    }, 1000); // 🔥 从 500ms 增加到 1000ms（1秒）

    return () => clearTimeout(debounceTimer);
  }, [searchText]); // 🔥 只依赖 searchText，不依赖 onSearchChange

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  const handleClear = () => {
    setSearchText("");
    // 🔥 立即清空搜索结果，不等待防抖
    if (onSearchChangeRef.current) {
      onSearchChangeRef.current("");
    }
  };

  const handleVoiceSearch = () => {
    // 预留语音搜索功能
    console.log("🎤 Voice search requested");
  };

  return (
    <View
      style={{
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 20,
        backgroundColor: "#F9FAFB",
        zIndex: 10,
      }}
      pointerEvents="box-none"
    >
      {/* 搜索输入框 */}
      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 12,
          paddingHorizontal: 16,
          paddingVertical: 12,
          flexDirection: "row",
          alignItems: "center",
          borderWidth: isFocused ? 2 : 1,
          borderColor: isFocused ? "#10B981" : "#E5E7EB",
          shadowColor: isFocused ? "#10B981" : "#000",
          shadowOffset: { width: 0, height: isFocused ? 4 : 2 },
          shadowOpacity: isFocused ? 0.15 : 0.05,
          shadowRadius: isFocused ? 8 : 4,
          elevation: isFocused ? 4 : 2,
        }}
        pointerEvents="auto"
      >
        <Search size={18} color={isFocused ? "#10B981" : "#6B7280"} />

        <TextInput
          style={{
            marginLeft: 12,
            fontSize: 16,
            color: "#111827",
            flex: 1,
          }}
          value={searchText}
          onChangeText={setSearchText}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          onFocus={handleFocus}
          onBlur={handleBlur}
          autoFocus={autoFocus}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
        />

        {/* 清空按钮 */}
        {searchText.length > 0 && (
          <TouchableOpacity
            onPress={handleClear}
            style={{
              padding: 4,
              marginLeft: 8,
            }}
          >
            <X size={16} color="#6B7280" />
          </TouchableOpacity>
        )}

        {/* 语音搜索按钮 */}
        <TouchableOpacity
          onPress={handleVoiceSearch}
          style={{
            padding: 4,
            marginLeft: 8,
          }}
        >
          <Mic size={16} color="#6B7280" />
        </TouchableOpacity>
      </View>

      {/* 搜索结果计数 */}
      {searchText && searchResultCount !== null && (
        <View
          style={{
            marginTop: 8,
            paddingHorizontal: 4,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              color: "#6B7280",
              textAlign: "center",
            }}
          >
            🔍 搜索「{searchText}」找到 {searchResultCount} 件衣物
          </Text>
        </View>
      )}
    </View>
  );
}
