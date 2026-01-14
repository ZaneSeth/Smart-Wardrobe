import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Palette,
  Star,
  Calendar,
  Folder,
  Package,
  MapPin,
  ChevronRight,
} from "lucide-react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import {
  getSizesByCategory,
  getSizeTitle,
} from "@/components/AddItem/constants";
import { cachedFetch, clearClothingCache } from "@/utils/apiCache";
import { PickerModal } from "@/components/AddItem/PickerModal";
import useSettingsStore from "@/utils/settingsStore";

export default function ClothingItemEditModal({
  visible,
  onClose,
  item,
  onSaved,
}) {
  const insets = useSafeAreaInsets();

  // 🔥 从全局设置获取尺码标准和存放地点
  const { sizeStandard, getAllStorageLocations, loadCustomStorageLocations } =
    useSettingsStore();

  // 🔥 新增：组件挂载状态追踪
  const isMountedRef = useRef(true);

  // 🔥 修复：使用 item 作为初始值
  const [editingItem, setEditingItem] = useState(item);

  // 编辑状态
  const [formData, setFormData] = useState({
    name: "",
    category_id: undefined,
    color: "",
    brand: "",
    season: "spring_summer",
    size_info: "",
    storage_location: "",
  });

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // 🔥 新增：Picker Modal 状态
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showSizePicker, setShowSizePicker] = useState(false);
  const [showSeasonPicker, setShowSeasonPicker] = useState(false);
  const [showStoragePicker, setShowStoragePicker] = useState(false);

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

  // 预定义的颜色选项
  const colorOptions = [
    { name: "黑色", value: "黑色" },
    { name: "白色", value: "白色" },
    { name: "灰色", value: "灰色" },
    { name: "红色", value: "红色" },
    { name: "蓝色", value: "蓝色" },
    { name: "绿色", value: "绿色" },
    { name: "黄色", value: "黄色" },
    { name: "紫色", value: "紫色" },
    { name: "橙色", value: "橙色" },
    { name: "粉色", value: "粉色" },
    { name: "棕色", value: "棕色" },
    { name: "米色", value: "米色" },
    { name: "咖啡色", value: "咖啡色" },
    { name: "深蓝色", value: "深蓝色" },
    { name: "浅蓝色", value: "浅蓝色" },
    { name: "深灰色", value: "深灰色" },
    { name: "浅灰色", value: "浅灰色" },
  ];

  // 季节选项
  const seasonOptions = [
    { label: "🌸 春季", value: "spring" },
    { label: "☀️ 夏季", value: "summer" },
    { label: "🍂 秋季", value: "autumn" },
    { label: "❄️ 冬季", value: "winter" },
    { label: "🌈 通用", value: "all_season" },
  ];

  // 🔥 修复1：当模态框打开时更新 editingItem
  useEffect(() => {
    if (visible && item) {
      console.log("📝 [EDIT MODAL] Modal opened, updating item:", {
        id: item.id,
        name: item.name,
      });
      setEditingItem({ ...item });
    }
  }, [visible, item?.id]);

  // 🔥 修复3：当模态框关闭时清理状态
  useEffect(() => {
    if (!visible) {
      // 延迟清空状态，等待关闭动画完成
      const timer = setTimeout(() => {
        if (isMountedRef.current) {
          console.log("🧹 Cleaning up edit modal state");
          setEditingItem(null);
          // 清空表单数据
          setFormData({
            name: "",
            category_id: undefined,
            color: "",
            brand: "",
            season: "spring_summer",
            size_info: "",
            storage_location: "",
          });
          // 关闭所有 Picker
          setShowCategoryPicker(false);
          setShowColorPicker(false);
          setShowSizePicker(false);
          setShowSeasonPicker(false);
          setShowStoragePicker(false);
        }
      }, 350);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  // 🔥 修复2：组件卸载时清理
  useEffect(() => {
    return () => {
      console.log("🔴 ClothingItemEditModal unmounting - cleanup");
      isMountedRef.current = false;
    };
  }, []);

  // 🔥 使用 editingItem 来初始化表单数据
  useEffect(() => {
    if (editingItem && visible) {
      console.log("📝 [EDIT MODAL] Initializing form data from editingItem:", {
        id: editingItem.id,
        name: editingItem.name,
        category_id: editingItem.category_id,
      });

      setFormData({
        name: editingItem.name || "",
        category_id: editingItem.category_id || undefined,
        color: editingItem.color || "",
        brand: editingItem.brand || "",
        season: editingItem.season || "spring_summer",
        size_info: editingItem.size_info || "",
        storage_location: editingItem.storage_location || "",
      });
    }
  }, [editingItem?.id, visible]);

  // 🔥 修复：获取分类列表，移除不必要的依赖
  useEffect(() => {
    if (visible) {
      fetchCategories();
    }
  }, [visible]);

  // 🔥 新增：加载自定义存放地点
  useEffect(() => {
    if (visible) {
      loadCustomStorageLocations();
    }
  }, [visible]);

  // 🔥 获取所有存放地点（默认 + 自定义）
  const storageLocations = getAllStorageLocations();

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await cachedFetch("/api/categories");
      if (isMountedRef.current) {
        setCategories(data.categories);
      }
    } catch (error) {
      console.error("获取分类失败:", error);
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  const handleSave = async () => {
    // 🔥 使用 editingItem 而不是 item
    if (!editingItem) {
      console.error("❌ [EDIT MODAL] No editingItem available");
      Alert.alert("错误", "编辑数据丢失，请重新打开");
      return;
    }

    // 验证必填字段
    if (!formData.name?.trim()) {
      Alert.alert("提示", "请输入衣物名称");
      return;
    }

    if (!formData.category_id) {
      Alert.alert("提示", "请选择分类");
      return;
    }

    try {
      setSaving(true);

      const updateData = {
        name: formData.name.trim(),
        category_id: formData.category_id,
        color: formData.color?.trim() || null,
        brand: formData.brand?.trim() || null,
        season: formData.season,
        size_info: formData.size_info?.trim() || null,
        storage_location: formData.storage_location?.trim() || null,
      };

      console.log("💾 Updating clothing item:", editingItem.id, updateData);

      const response = await fetch(`/api/clothing/${editingItem.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "更新失败");
      }

      const result = await response.json();
      console.log("✅ Clothing item updated:", result);

      // Clear the clothing cache to ensure fresh data on next load
      clearClothingCache();

      // 🔥 修复：先调用 onSaved，让父组件知道保存成功并处理返回逻辑
      if (onSaved && isMountedRef.current) {
        onSaved(result.item);
      }

      // 🔥 然后关闭模态框（不会重置 editFromDetail，由父组件处理）
      onClose();
    } catch (error) {
      console.error("❌ Update error:", error);
      if (isMountedRef.current) {
        Alert.alert("错误", error.message || "更新失败，请重试");
      }
    } finally {
      if (isMountedRef.current) {
        setSaving(false);
      }
    }
  };

  // 🔥 修复：使用 editingItem 进行判断，并在 visible 时才显示
  if (!editingItem && visible) {
    console.warn("⚠️ [EDIT MODAL] No editingItem available while visible");
    return null;
  }

  // 🔥 只在 visible 时才渲染
  if (!visible) {
    return null;
  }

  // 🔥 如果 item 不存在，显示错误状态而不是返回 null
  if (!item && !editingItem) {
    console.warn("⚠️ [EDIT MODAL] No item available");
    return (
      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={onClose}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#F9FAFB",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 16, color: "#6B7280" }}>
            加载失败，请重试
          </Text>
          <TouchableOpacity
            onPress={onClose}
            style={{
              marginTop: 16,
              backgroundColor: "#3B82F6",
              paddingHorizontal: 24,
              paddingVertical: 12,
              borderRadius: 8,
            }}
          >
            <Text style={{ color: "#FFFFFF", fontWeight: "600" }}>关闭</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  }

  console.log("🔧 [EDIT MODAL] Rendering:", {
    visible,
    editingItemId: editingItem?.id,
    editingItemName: editingItem?.name,
    formDataName: formData.name,
    isMounted: isMountedRef.current,
  });

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
        {/* Header */}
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
            }}
          >
            <TouchableOpacity
              onPress={onClose}
              style={{
                paddingVertical: 8,
                paddingHorizontal: 4,
              }}
            >
              <Text style={{ fontSize: 16, color: "#6B7280" }}>取消</Text>
            </TouchableOpacity>

            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: "#111827",
              }}
            >
              编辑衣物
            </Text>

            <TouchableOpacity
              onPress={handleSave}
              style={{
                paddingVertical: 8,
                paddingHorizontal: 4,
                opacity: saving ? 0.6 : 1,
              }}
              disabled={saving}
            >
              <Text
                style={{
                  fontSize: 16,
                  color: saving ? "#9CA3AF" : "#10B981",
                  fontWeight: "600",
                }}
              >
                {saving ? "保存中..." : "完成"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Content */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 20,
            paddingBottom: insets.bottom + 20,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Form Fields */}
          <Animated.View entering={FadeInDown}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: "#111827",
                marginBottom: 16,
              }}
            >
              衣物信息
            </Text>

            {/* 衣物名称 */}
            <View style={{ marginBottom: 16 }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#374151",
                  marginBottom: 8,
                }}
              >
                衣物名称 *
              </Text>
              <TextInput
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 12,
                  padding: 16,
                  fontSize: 16,
                  color: "#111827",
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                }}
                value={formData.name}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, name: text }))
                }
                placeholder="输入衣物名称..."
                placeholderTextColor="#9CA3AF"
              />
            </View>

            {/* 1. 📁 分类选择 - 始终显示 */}
            <View style={{ marginBottom: 16 }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#374151",
                  marginBottom: 8,
                }}
              >
                <Folder size={16} color="#374151" /> 分类 *
              </Text>
              <TouchableOpacity
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  paddingHorizontal: 16,
                  paddingVertical: 16,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
                onPress={() => setShowCategoryPicker(true)}
              >
                <Text
                  style={{
                    fontSize: 16,
                    color: formData.category_id ? "#111827" : "#9CA3AF",
                  }}
                >
                  {formData.category_id
                    ? categories.find((c) => c.id === formData.category_id)
                      ? `${categories.find((c) => c.id === formData.category_id).icon} ${categories.find((c) => c.id === formData.category_id).name}`
                      : "请选择分类..."
                    : "请选择分类..."}
                </Text>
                <ChevronRight size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            {/* 2. 🎨 颜色选择 */}
            <View style={{ marginBottom: 16 }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#374151",
                  marginBottom: 8,
                }}
              >
                <Palette size={16} color="#374151" /> 颜色
              </Text>
              <TouchableOpacity
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  paddingHorizontal: 16,
                  paddingVertical: 16,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
                onPress={() => setShowColorPicker(true)}
              >
                <Text
                  style={{
                    fontSize: 16,
                    color: formData.color ? "#111827" : "#9CA3AF",
                  }}
                >
                  {formData.color || "请选择颜色..."}
                </Text>
                <ChevronRight size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            {/* 3. ⭐ 品牌 */}
            <View style={{ marginBottom: 16 }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#374151",
                  marginBottom: 8,
                }}
              >
                <Star size={16} color="#374151" /> 品牌
              </Text>
              <TextInput
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 12,
                  padding: 16,
                  fontSize: 16,
                  color: "#111827",
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                }}
                value={formData.brand}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, brand: text }))
                }
                placeholder="输入品牌名称..."
                placeholderTextColor="#9CA3AF"
              />
            </View>

            {/* 4. 📦 尺码选择 - 🔥 根据类别动态显示尺码标题和选项 */}
            <View style={{ marginBottom: 16 }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#374151",
                  marginBottom: 8,
                }}
              >
                <Package size={16} color="#374151" /> {sizeTitle}
              </Text>
              <TouchableOpacity
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  paddingHorizontal: 16,
                  paddingVertical: 16,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
                onPress={() => setShowSizePicker(true)}
              >
                <Text
                  style={{
                    fontSize: 16,
                    color: formData.size_info ? "#111827" : "#9CA3AF",
                  }}
                >
                  {formData.size_info ||
                    (formData.category_id === 3
                      ? "请选择鞋码..."
                      : isAccessoryCategory
                        ? "请选择尺寸..."
                        : "请选择尺码...")}
                </Text>
                <ChevronRight size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            {/* 5. 🌸 季节选择 - 始终显示 */}
            <View style={{ marginBottom: 16 }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#374151",
                  marginBottom: 8,
                }}
              >
                <Calendar size={16} color="#374151" /> 适用季节
              </Text>
              <TouchableOpacity
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  paddingHorizontal: 16,
                  paddingVertical: 16,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
                onPress={() => setShowSeasonPicker(true)}
              >
                <Text style={{ fontSize: 16, color: "#111827" }}>
                  {seasonOptions.find((s) => s.value === formData.season)
                    ?.label || "请选择季节..."}
                </Text>
                <ChevronRight size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            {/* 6. 📍 存放位置选择 */}
            <View style={{ marginBottom: 16 }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#374151",
                  marginBottom: 8,
                }}
              >
                <MapPin size={16} color="#374151" /> 存放位置
              </Text>
              <TouchableOpacity
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  paddingHorizontal: 16,
                  paddingVertical: 16,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
                onPress={() => setShowStoragePicker(true)}
              >
                <Text
                  style={{
                    fontSize: 16,
                    color: formData.storage_location ? "#111827" : "#9CA3AF",
                  }}
                >
                  {formData.storage_location || "请选择存放位置..."}
                </Text>
                <ChevronRight size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>

        {/* Picker Modals */}
        {/* 分类选择器 */}
        <PickerModal
          visible={showCategoryPicker}
          title="选择分类"
          items={categories}
          onSelect={(category) => {
            setFormData((prev) => ({ ...prev, category_id: category.id }));
            setShowCategoryPicker(false);
          }}
          onClose={() => setShowCategoryPicker(false)}
          insets={insets}
          renderItem={(category) => (
            <Text style={{ fontSize: 16, color: "#111827" }}>
              {category.icon} {category.name}
            </Text>
          )}
        />

        {/* 颜色选择器 */}
        <PickerModal
          visible={showColorPicker}
          title="选择颜色"
          items={colorOptions}
          onSelect={(color) => {
            setFormData((prev) => ({ ...prev, color: color.value }));
            setShowColorPicker(false);
          }}
          onClose={() => setShowColorPicker(false)}
          insets={insets}
          renderItem={(color) => (
            <Text style={{ fontSize: 16, color: "#111827" }}>{color.name}</Text>
          )}
        />

        {/* 尺码选择器 - 🔥 根据类别动态显示标题和选项 */}
        <PickerModal
          visible={showSizePicker}
          title={sizeTitle}
          items={currentSizes}
          onSelect={(size) => {
            setFormData((prev) => ({ ...prev, size_info: size }));
            setShowSizePicker(false);
          }}
          onClose={() => setShowSizePicker(false)}
          insets={insets}
        />

        {/* 季节选择器 */}
        <PickerModal
          visible={showSeasonPicker}
          title="选择季节"
          items={seasonOptions}
          onSelect={(season) => {
            setFormData((prev) => ({ ...prev, season: season.value }));
            setShowSeasonPicker(false);
          }}
          onClose={() => setShowSeasonPicker(false)}
          insets={insets}
          renderItem={(season) => (
            <Text style={{ fontSize: 16, color: "#111827" }}>
              {season.label}
            </Text>
          )}
        />

        {/* 存放位置选择器 */}
        <PickerModal
          visible={showStoragePicker}
          title="选择存放位置"
          items={storageLocations}
          onSelect={(location) => {
            setFormData((prev) => ({ ...prev, storage_location: location }));
            setShowStoragePicker(false);
          }}
          onClose={() => setShowStoragePicker(false)}
          insets={insets}
        />
      </View>
    </Modal>
  );
}
