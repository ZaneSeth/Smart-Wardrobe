import React from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Image } from "expo-image";
import { FormField } from "./FormField";
import { ColorSelector } from "./ColorSelector";
import { PickerModal } from "./PickerModal";
import { seasons, getSizesByCategory, getSizeTitle } from "./constants";
import useSettingsStore from "../../utils/settingsStore";

export function FormStep({
  processedImageUri,
  backgroundRemovedImageUri,
  aiAnalyzing,
  formData,
  categories,
  loading,
  insets,
  showCategoryPicker,
  showSeasonPicker,
  showSizePicker,
  showStoragePicker,
  onFormDataChange,
  onSetShowCategoryPicker,
  onSetShowSeasonPicker,
  onSetShowSizePicker,
  onSetShowStoragePicker,
  onSave,
}) {
  // 🔥 从全局设置获取尺码标准和存放地点
  const { sizeStandard, getAllStorageLocations, loadCustomStorageLocations } =
    useSettingsStore();

  // 🔥 加载自定义存放地点
  React.useEffect(() => {
    loadCustomStorageLocations();
  }, []);

  // 🔥 获取所有存放地点（默认 + 自定义）
  const storageLocations = getAllStorageLocations();

  // 🔥 根据选中的类别和尺码标准动态获取尺码选项
  const currentSizes = React.useMemo(() => {
    if (!formData.category_id) {
      return [];
    }
    return getSizesByCategory(formData.category_id, sizeStandard);
  }, [formData.category_id, sizeStandard]);

  // 🔥 根据选中的类别动态获取尺码标题
  const sizeTitle = React.useMemo(() => {
    if (!formData.category_id) {
      return "尺码";
    }
    return getSizeTitle(formData.category_id, sizeStandard);
  }, [formData.category_id, sizeStandard]);

  // 🔥 判断是否是包包/配饰类别（不需要显示尺码标准）
  const isAccessoryCategory = React.useMemo(() => {
    return [4, 5].includes(formData.category_id);
  }, [formData.category_id]);

  const displayImageUri = backgroundRemovedImageUri || processedImageUri;

  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: insets.bottom + 20,
        }}
      >
        {/* Image Preview */}
        <View style={{ alignItems: "center", marginBottom: 32 }}>
          <View
            style={{
              width: 120,
              height: 120,
              borderRadius: 12,
              overflow: "hidden",
              backgroundColor: "#F3F4F6",
              position: "relative",
            }}
          >
            {displayImageUri && (
              <Image
                source={{ uri: displayImageUri }}
                style={{ width: "100%", height: "100%" }}
                contentFit="cover"
                onLoad={() => {
                  if (
                    backgroundRemovedImageUri &&
                    displayImageUri === backgroundRemovedImageUri
                  ) {
                    console.log(
                      "🎯 表单显示背景移除后的图片:",
                      displayImageUri,
                    );
                  } else {
                    console.log("📷 表单显示AI处理后的图片:", displayImageUri);
                  }
                }}
              />
            )}
            {backgroundRemovedImageUri &&
              displayImageUri === backgroundRemovedImageUri && (
                <View
                  style={{
                    position: "absolute",
                    top: 4,
                    right: 4,
                    backgroundColor: "rgba(16, 185, 129, 0.9)",
                    borderRadius: 8,
                    paddingHorizontal: 4,
                    paddingVertical: 2,
                  }}
                >
                  <Text
                    style={{ fontSize: 8, fontWeight: "600", color: "#FFFFFF" }}
                  >
                    抠图
                  </Text>
                </View>
              )}
          </View>
          {aiAnalyzing && (
            <View style={{ marginTop: 8, alignItems: "center" }}>
              <Text style={{ fontSize: 12, color: "#F59E0B" }}>
                🤖 AI正在识别衣物信息...
              </Text>
            </View>
          )}
        </View>

        {/* Form Fields */}
        <FormField
          label="衣物名称"
          value={formData.name}
          placeholder="例如: 白色衬衫"
          onChangeText={(text) => onFormDataChange({ ...formData, name: text })}
          showAIBadge={!!formData.name}
          required={true}
        />

        {/* 分类选择 */}
        <FormField
          label="分类"
          value={
            formData.category_id
              ? categories.find((c) => c.id === formData.category_id)?.name
              : ""
          }
          placeholder="请选择分类"
          type="select"
          required={true}
          showAIBadge={!!formData.category_id}
          onPress={() => onSetShowCategoryPicker(true)}
        />

        {/* AI识别颜色 - 只读显示 */}
        {formData.color && (
          <View style={{ marginBottom: 20 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: "#111827",
                }}
              >
                主要颜色
              </Text>
              <Text style={{ fontSize: 12, color: "#10B981", marginLeft: 8 }}>
                ✨ AI识别
              </Text>
            </View>
            <View
              style={{
                backgroundColor: "#F3F4F6",
                borderWidth: 1,
                borderColor: "#E5E7EB",
                borderRadius: 12,
                paddingHorizontal: 16,
                paddingVertical: 12,
              }}
            >
              <Text style={{ fontSize: 16, color: "#374151" }}>
                {formData.color}
              </Text>
            </View>
          </View>
        )}

        {/* 尺码选择 - 🔥 根据类别动态显示标题和占位符 */}
        <FormField
          label={sizeTitle}
          value={formData.size_info}
          placeholder={
            formData.category_id === 3
              ? `选择鞋码 (${sizeStandard === "US" ? "美码" : "欧码"})`
              : isAccessoryCategory
                ? "选择尺寸"
                : `选择尺码 (${sizeStandard === "US" ? "美标" : "欧标"})`
          }
          type="select"
          onPress={() => onSetShowSizePicker(true)}
        />

        {/* 品牌 - 显示AI识别badge */}
        <FormField
          label="品牌"
          value={formData.brand}
          placeholder="例如: ZARA"
          onChangeText={(text) =>
            onFormDataChange({ ...formData, brand: text })
          }
          showAIBadge={!!formData.brand}
        />

        {/* 存放地点 */}
        <FormField
          label="存放地点"
          value={formData.storage_location}
          placeholder="选择存放地点"
          type="select"
          onPress={() => onSetShowStoragePicker(true)}
        />

        {/* 适用季节 */}
        <FormField
          label="适用季节"
          value={
            formData.season === "spring"
              ? "春季"
              : formData.season === "summer"
                ? "夏季"
                : formData.season === "autumn"
                  ? "秋季"
                  : formData.season === "winter"
                    ? "冬季"
                    : formData.season === "all_season"
                      ? "通用"
                      : formData.season || ""
          }
          placeholder="选择季节"
          type="select"
          showAIBadge={!!formData.season}
          onPress={() => onSetShowSeasonPicker(true)}
        />

        {/* Recording Time Display */}
        <View style={{ marginBottom: 32 }}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: "#111827",
              marginBottom: 8,
            }}
          >
            录入时间
          </Text>
          <View
            style={{
              backgroundColor: "#F3F4F6",
              borderWidth: 1,
              borderColor: "#E5E7EB",
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 12,
            }}
          >
            <Text style={{ fontSize: 16, color: "#6B7280" }}>
              {new Date().toLocaleString("zh-CN", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </Text>
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={{
            backgroundColor:
              loading || !formData.category_id || !formData.name
                ? "#D1D5DB"
                : "#F59E0B",
            paddingVertical: 16,
            borderRadius: 12,
            alignItems: "center",
          }}
          onPress={onSave}
          disabled={loading || !formData.category_id || !formData.name}
        >
          <Text style={{ fontSize: 18, fontWeight: "600", color: "#FFFFFF" }}>
            {loading
              ? "保存中..."
              : !formData.name
                ? "请填写衣物名称"
                : !formData.category_id
                  ? "请选择分类"
                  : "保存衣物"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Category Picker Modal */}
      <PickerModal
        visible={showCategoryPicker}
        title="选择分类"
        items={categories.map((cat) => cat.name)}
        onSelect={(categoryName) => {
          const selectedCategory = categories.find(
            (c) => c.name === categoryName,
          );

          console.log("🔧 User manually selected category:");
          console.log("  Selected category name:", categoryName);
          console.log("  Found category object:", selectedCategory);
          console.log("  Previous category_id:", formData.category_id);

          if (selectedCategory) {
            console.log(
              "  Setting new category_id:",
              selectedCategory.id,
              "(type:",
              typeof selectedCategory.id,
              ")",
            );
            onFormDataChange({ ...formData, category_id: selectedCategory.id });
          } else {
            console.error("❌ Category not found for name:", categoryName);
          }
          onSetShowCategoryPicker(false);
        }}
        onClose={() => onSetShowCategoryPicker(false)}
        insets={insets}
      />

      {/* Season Picker Modal */}
      <PickerModal
        visible={showSeasonPicker}
        title="选择季节"
        items={[
          { label: "春季", value: "spring" },
          { label: "夏季", value: "summer" },
          { label: "秋季", value: "autumn" },
          { label: "冬季", value: "winter" },
          { label: "通用", value: "all_season" },
        ]}
        onSelect={(seasonData) => {
          const seasonValue =
            typeof seasonData === "string" ? seasonData : seasonData.value;
          onFormDataChange({ ...formData, season: seasonValue });
          onSetShowSeasonPicker(false);
        }}
        onClose={() => onSetShowSeasonPicker(false)}
        insets={insets}
      />

      {/* Size Picker Modal - 🔥 根据类别动态显示标题和选项 */}
      <PickerModal
        visible={showSizePicker}
        title={sizeTitle}
        items={currentSizes}
        onSelect={(size) => {
          onFormDataChange({ ...formData, size_info: size });
          onSetShowSizePicker(false);
        }}
        onClose={() => onSetShowSizePicker(false)}
        insets={insets}
      />

      {/* Storage Picker Modal */}
      <PickerModal
        visible={showStoragePicker}
        title="选择存放地点"
        items={storageLocations}
        onSelect={(location) => {
          onFormDataChange({ ...formData, storage_location: location });
          onSetShowStoragePicker(false);
        }}
        onClose={() => onSetShowStoragePicker(false)}
        insets={insets}
      />
    </ScrollView>
  );
}
