import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import {
  X,
  Calendar,
  MapPin,
  Plus,
  Star,
  Heart,
  Check,
  AlertTriangle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from "lucide-react-native";

export default function RecordWearModal({
  visible,
  onClose,
  initialOutfit = null, // 从收藏页面传入的搭配
  onSuccess,
}) {
  // ========== 状态管理 ==========
  const [loading, setLoading] = useState(false);
  const [checkingDuplicate, setCheckingDuplicate] = useState(false);

  // 搭配信息
  const [selectedOutfit, setSelectedOutfit] = useState(initialOutfit);

  // 环境信息
  const [occasions, setOccasions] = useState([]);
  const [selectedOccasion, setSelectedOccasion] = useState(null);
  const [metPeople, setMetPeople] = useState([]);
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");

  // 🆕 场合下拉菜单状态（改为简单下拉）
  const [occasionDropdownVisible, setOccasionDropdownVisible] = useState(false);

  // 评价信息
  const [overallRating, setOverallRating] = useState(0);
  const [comfortRating, setComfortRating] = useState(0);
  const [styleRating, setStyleRating] = useState(0);

  // 重复检测
  const [duplicateRecords, setDuplicateRecords] = useState([]);
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false);

  // 添加人员输入
  const [showAddPerson, setShowAddPerson] = useState(false);
  const [newPersonName, setNewPersonName] = useState("");

  // ========== 初始化 ==========
  useEffect(() => {
    if (visible) {
      loadOccasions();
      setSelectedOutfit(initialOutfit);
    }
  }, [visible, initialOutfit]);

  // 加载场合列表
  const loadOccasions = async () => {
    try {
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_PROXY_BASE_URL}/api/occasions`,
      );
      const data = await response.json();
      setOccasions(data.occasions || []);
    } catch (error) {
      console.error("加载场合失败:", error);
    }
  };

  // ========== 人员管理 ==========
  const handleAddPerson = () => {
    if (newPersonName.trim()) {
      setMetPeople([...metPeople, newPersonName.trim()]);
      setNewPersonName("");
      setShowAddPerson(false);
    }
  };

  const handleRemovePerson = (index) => {
    setMetPeople(metPeople.filter((_, i) => i !== index));
  };

  // ========== 检测重复穿搭 ==========
  const checkDuplicateWear = async () => {
    // 只有选择了搭配，且（有场合或有人员）时才检测
    if (!selectedOutfit) {
      return false;
    }

    if (!selectedOccasion && (!metPeople || metPeople.length === 0)) {
      return false; // 既没场合也没人员，不检测
    }

    setCheckingDuplicate(true);
    try {
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_PROXY_BASE_URL}/api/wear-records/check-duplicate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            outfit_id: selectedOutfit.id,
            occasion_id: selectedOccasion?.id,
            met_people: metPeople,
          }),
        },
      );
      const data = await response.json();

      if (data.has_duplicates) {
        setDuplicateRecords(data.duplicate_records);
        setShowDuplicateWarning(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error("检测重复失败:", error);
      return false;
    } finally {
      setCheckingDuplicate(false);
    }
  };

  // ========== 保存记录 ==========
  const handleSave = async (skipDuplicateCheck = false) => {
    // 验证必填项
    if (!selectedOutfit) {
      Alert.alert("提示", "请选择一套搭配");
      return;
    }

    // 检测重复（可跳过）
    if (!skipDuplicateCheck) {
      const hasDuplicate = await checkDuplicateWear();
      if (hasDuplicate) {
        return; // 显示重复提醒，等待用户选择
      }
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_PROXY_BASE_URL}/api/wear-records`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            outfit_id: selectedOutfit.id,
            occasion_id: selectedOccasion?.id,
            met_people: metPeople.length > 0 ? metPeople : null,
            location: location || null,
            notes: notes || null,
            rating: overallRating || null,
            comfort_rating: comfortRating || null,
            style_rating: styleRating || null,
            worn_date: new Date().toISOString().split("T")[0],
          }),
        },
      );

      const data = await response.json();

      if (data.success) {
        Alert.alert("成功", "穿搭记录已保存！", [
          {
            text: "查看日记",
            onPress: () => {
              onClose();
              onSuccess?.();
            },
          },
        ]);
        resetForm();
      } else {
        Alert.alert("失败", data.error || "保存失败");
      }
    } catch (error) {
      console.error("保存记录失败:", error);
      Alert.alert("错误", "网络错误，请重试");
    } finally {
      setLoading(false);
    }
  };

  // 重置表单
  const resetForm = () => {
    setSelectedOccasion(null);
    setMetPeople([]);
    setLocation("");
    setNotes("");
    setOverallRating(0);
    setComfortRating(0);
    setStyleRating(0);
    setDuplicateRecords([]);
    setShowDuplicateWarning(false);
  };

  // ========== 渲染星级选择器 ==========
  const StarRating = ({ value, onChange, label, hint, color = "#F59E0B" }) => (
    <View style={styles.ratingRow}>
      <View style={styles.ratingInfo}>
        <Text style={styles.ratingLabel}>{label}</Text>
        <Text style={styles.ratingHint}>{hint}</Text>
      </View>
      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => onChange(star)}
            style={styles.starButton}
          >
            <Star
              size={28}
              color={star <= value ? color : "#D1D5DB"}
              fill={star <= value ? color : "transparent"}
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  // ========== 渲染重复提醒弹窗 ==========
  const DuplicateWarning = () => (
    <Modal visible={showDuplicateWarning} transparent animationType="fade">
      <View style={styles.duplicateBackdrop}>
        <View style={styles.duplicateContainer}>
          {/* 标题 */}
          <View style={styles.duplicateHeader}>
            <AlertTriangle size={32} color="#F59E0B" />
            <Text style={styles.duplicateTitle}>重复穿搭提醒</Text>
          </View>

          {/* 提示信息 */}
          <Text style={styles.duplicateMessage}>
            您可能在类似场合穿过这套搭配：
          </Text>

          {/* 历史记录 */}
          <ScrollView style={styles.duplicateList}>
            {duplicateRecords.map((record, index) => (
              <View key={index} style={styles.duplicateCard}>
                <View style={styles.duplicateCardHeader}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.duplicateDate}>
                    {new Date(record.worn_date).toLocaleDateString("zh-CN")}
                  </Text>
                </View>

                {/* 重复原因 */}
                {record.duplicate_reason && (
                  <View style={styles.duplicateReasonBadge}>
                    <Text style={styles.duplicateReasonText}>
                      ⚠️ {record.duplicate_reason}
                    </Text>
                  </View>
                )}

                {record.occasion_name && (
                  <Text style={styles.duplicateInfo}>
                    🎯 场合: {record.occasion_name}
                  </Text>
                )}

                {record.met_people?.length > 0 && (
                  <Text style={styles.duplicateInfo}>
                    👥 见过: {record.met_people.join("、")}
                  </Text>
                )}

                {record.location && (
                  <Text style={styles.duplicateInfo}>
                    📍 地点: {record.location}
                  </Text>
                )}

                {record.rating && (
                  <View style={styles.duplicateRating}>
                    <Text style={styles.duplicateRatingLabel}>评分:</Text>
                    <View style={styles.duplicateStars}>
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          color={i < record.rating ? "#F59E0B" : "#D1D5DB"}
                          fill={i < record.rating ? "#F59E0B" : "transparent"}
                        />
                      ))}
                    </View>
                  </View>
                )}
              </View>
            ))}
          </ScrollView>

          {/* 操作按钮 */}
          <View style={styles.duplicateActions}>
            <TouchableOpacity
              style={styles.duplicateContinueButton}
              onPress={() => {
                setShowDuplicateWarning(false);
                handleSave(true); // 跳过重复检测
              }}
            >
              <Check size={18} color="#10B981" />
              <Text style={styles.duplicateContinueText}>继续记录</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.duplicateChangeButton}
              onPress={() => {
                setShowDuplicateWarning(false);
                onClose();
              }}
            >
              <RefreshCw size={18} color="#FFFFFF" />
              <Text style={styles.duplicateChangeText}>换一套</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  // 🆕 渲染场合下拉菜单（简单下拉形式）
  const OccasionDropdown = () => {
    if (!occasionDropdownVisible) return null;

    return (
      <View
        style={{
          position: "absolute",
          top: 56, // 下拉按钮的高度 + 一些间距
          left: 0,
          right: 0,
          backgroundColor: "#FFFFFF",
          borderRadius: 8,
          borderWidth: 1,
          borderColor: "#E5E7EB",
          maxHeight: 240,
          zIndex: 1000,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.15,
          shadowRadius: 8,
          elevation: 5,
        }}
      >
        <ScrollView
          showsVerticalScrollIndicator={true}
          nestedScrollEnabled={true}
        >
          {/* 无场合选项 */}
          <TouchableOpacity
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 16,
              paddingVertical: 14,
              borderBottomWidth: 1,
              borderBottomColor: "#F3F4F6",
              backgroundColor: !selectedOccasion ? "#F9FAFB" : "#FFFFFF",
            }}
            onPress={() => {
              setSelectedOccasion(null);
              setOccasionDropdownVisible(false);
            }}
          >
            <Text
              style={{
                fontSize: 15,
                color: !selectedOccasion ? "#10B981" : "#374151",
                fontWeight: !selectedOccasion ? "600" : "400",
              }}
            >
              不选择场合
            </Text>
            {!selectedOccasion && (
              <Check size={18} color="#10B981" strokeWidth={2.5} />
            )}
          </TouchableOpacity>

          {/* 场合选项 */}
          {occasions.map((occasion, index) => (
            <TouchableOpacity
              key={occasion.id}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: 16,
                paddingVertical: 14,
                borderBottomWidth: index < occasions.length - 1 ? 1 : 0,
                borderBottomColor: "#F3F4F6",
                backgroundColor:
                  selectedOccasion?.id === occasion.id ? "#F9FAFB" : "#FFFFFF",
              }}
              onPress={() => {
                setSelectedOccasion(occasion);
                setOccasionDropdownVisible(false);
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  color:
                    selectedOccasion?.id === occasion.id
                      ? "#10B981"
                      : "#374151",
                  fontWeight:
                    selectedOccasion?.id === occasion.id ? "600" : "400",
                }}
              >
                {occasion.name}
              </Text>
              {selectedOccasion?.id === occasion.id && (
                <Check size={18} color="#10B981" strokeWidth={2.5} />
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  // ========== 主界面渲染 ==========
  return (
    <>
      <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
        <View style={styles.container}>
          {/* 标题栏 */}
          <View style={styles.header}>
            <Text style={styles.title}>记录今日穿搭</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {/* 日期显示 */}
            <View style={styles.dateSection}>
              <Calendar size={20} color="#10B981" />
              <Text style={styles.dateText}>
                {new Date().toLocaleDateString("zh-CN", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  weekday: "long",
                })}
              </Text>
            </View>

            {/* ========== ① 搭配预览 ========== */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                👔 今日穿搭 <Text style={styles.required}>*</Text>
              </Text>

              {selectedOutfit ? (
                <View style={styles.outfitCard}>
                  <Image
                    source={{ uri: selectedOutfit.image_url }}
                    style={styles.outfitImage}
                    resizeMode="cover"
                  />
                  <View style={styles.outfitInfo}>
                    <Text style={styles.outfitName}>
                      {selectedOutfit.name || selectedOutfit.group_name}
                    </Text>
                    <Text style={styles.outfitSubtitle}>
                      {selectedOutfit.description || "搭配完美"}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.changeButton}
                    onPress={() => {
                      Alert.alert("提示", "请从收藏页面选择搭配");
                    }}
                  >
                    <Text style={styles.changeText}>更换</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.emptyOutfit}>
                  <Text style={styles.emptyText}>请先选择一套搭配</Text>
                </View>
              )}
            </View>

            {/* ========== ② 环境信息 ========== */}
            {/* 🔧 场合选择器 - 改为简单下拉清单 */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🎯 场合（可选）</Text>
              <View style={{ position: "relative", zIndex: 1000 }}>
                <TouchableOpacity
                  style={styles.dropdownButton}
                  onPress={() =>
                    setOccasionDropdownVisible(!occasionDropdownVisible)
                  }
                >
                  <Text
                    style={[
                      styles.dropdownText,
                      !selectedOccasion && styles.dropdownPlaceholder,
                    ]}
                  >
                    {selectedOccasion?.name || "选择场合"}
                  </Text>
                  {occasionDropdownVisible ? (
                    <ChevronUp size={20} color="#6B7280" />
                  ) : (
                    <ChevronDown size={20} color="#6B7280" />
                  )}
                </TouchableOpacity>

                {/* 下拉菜单 */}
                <OccasionDropdown />
              </View>
            </View>

            {/* 见面人员 */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>👥 见面人员（可选）</Text>
              <View style={styles.peopleContainer}>
                {metPeople.map((person, index) => (
                  <View key={index} style={styles.personTag}>
                    <Text style={styles.personText}>{person}</Text>
                    <TouchableOpacity onPress={() => handleRemovePerson(index)}>
                      <X size={14} color="#6B7280" />
                    </TouchableOpacity>
                  </View>
                ))}

                {showAddPerson ? (
                  <View style={styles.addPersonInput}>
                    <TextInput
                      style={styles.personInput}
                      placeholder="输入姓名"
                      value={newPersonName}
                      onChangeText={setNewPersonName}
                      autoFocus
                    />
                    <TouchableOpacity
                      onPress={handleAddPerson}
                      style={styles.confirmButton}
                    >
                      <Check size={18} color="#10B981" />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.addPersonButton}
                    onPress={() => setShowAddPerson(true)}
                  >
                    <Plus size={16} color="#10B981" />
                    <Text style={styles.addPersonText}>添加人员</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* 地点 */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>📍 地点（可选）</Text>
              <View style={styles.inputContainer}>
                <MapPin size={18} color="#9CA3AF" />
                <TextInput
                  style={styles.input}
                  placeholder="如：公司、餐厅、户外..."
                  value={location}
                  onChangeText={setLocation}
                />
              </View>
            </View>

            {/* ========== ③ 即时评价 ========== */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>⭐ 穿搭评价（可选）</Text>
              <Text style={styles.sectionHint}>现在评价或稍后补充都可以</Text>

              <StarRating
                label="整体效果"
                hint="这套搭配整体感觉如何？"
                value={overallRating}
                onChange={setOverallRating}
                color="#F59E0B"
              />

              <StarRating
                label="舒适度"
                hint="穿着舒适吗？"
                value={comfortRating}
                onChange={setComfortRating}
                color="#10B981"
              />

              <StarRating
                label="吸睛度"
                hint="回头率如何？"
                value={styleRating}
                onChange={setStyleRating}
                color="#EF4444"
              />
            </View>

            {/* ========== ④ 备注心得 ========== */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>💭 备注心得（可选）</Text>
              <TextInput
                style={styles.textarea}
                placeholder="记录今天的穿搭感受、场合细节..."
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            {/* 底部占位 */}
            <View style={{ height: 100 }} />
          </ScrollView>

          {/* 底部操作栏 */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelText}>取消</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.saveButton,
                (!selectedOutfit || loading) && styles.saveButtonDisabled,
              ]}
              onPress={() => handleSave(false)}
              disabled={!selectedOutfit || loading}
            >
              {loading || checkingDuplicate ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Heart size={18} color="#FFFFFF" fill="#FFFFFF" />
                  <Text style={styles.saveText}>保存记录</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* 重复提醒弹窗 */}
      <DuplicateWarning />
    </>
  );
}

const styles = {
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
  },
  dateSection: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
  },
  dateText: {
    fontSize: 14,
    color: "#065F46",
    marginLeft: 8,
    fontWeight: "500",
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  sectionHint: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 12,
  },
  required: {
    color: "#EF4444",
    fontSize: 14,
  },

  // 搭配卡片
  outfitCard: {
    flexDirection: "row",
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
    alignItems: "center",
  },
  outfitImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: "#E5E7EB",
  },
  outfitInfo: {
    flex: 1,
    marginLeft: 12,
  },
  outfitName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 2,
  },
  outfitSubtitle: {
    fontSize: 13,
    color: "#6B7280",
  },
  changeButton: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  changeText: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },
  emptyOutfit: {
    padding: 24,
    alignItems: "center",
    backgroundColor: "#FEF3C7",
    borderRadius: 12,
    marginTop: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#92400E",
  },

  // 标签选择
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 8,
    gap: 8,
  },
  tag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  tagSelected: {
    backgroundColor: "#DBEAFE",
    borderColor: "#3B82F6",
  },
  tagText: {
    fontSize: 14,
    color: "#6B7280",
  },
  tagTextSelected: {
    color: "#1E40AF",
    fontWeight: "600",
  },

  // 人员管理
  peopleContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 8,
    gap: 8,
  },
  personTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#DBEAFE",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  personText: {
    fontSize: 14,
    color: "#1E40AF",
    fontWeight: "500",
  },
  addPersonButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
    borderWidth: 1,
    borderColor: "#10B981",
    borderStyle: "dashed",
  },
  addPersonText: {
    fontSize: 14,
    color: "#10B981",
    fontWeight: "500",
  },
  addPersonInput: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#10B981",
    paddingHorizontal: 8,
    gap: 4,
  },
  personInput: {
    flex: 1,
    paddingVertical: 6,
    fontSize: 14,
    color: "#111827",
  },
  confirmButton: {
    padding: 4,
  },

  // 输入框
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    paddingHorizontal: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    paddingLeft: 8,
    fontSize: 14,
    color: "#111827",
  },
  textarea: {
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: "#111827",
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    minHeight: 100,
  },

  // 星级评价
  ratingRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  ratingInfo: {
    marginBottom: 8,
  },
  ratingLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 2,
  },
  ratingHint: {
    fontSize: 13,
    color: "#6B7280",
  },
  starsRow: {
    flexDirection: "row",
    gap: 8,
  },
  starButton: {
    padding: 4,
  },

  // 底部操作
  footer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
  },
  cancelText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#6B7280",
  },
  saveButton: {
    flex: 2,
    flexDirection: "row",
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: "#10B981",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  saveButtonDisabled: {
    backgroundColor: "#D1D5DB",
  },
  saveText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  // 重复提醒弹窗
  duplicateBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  duplicateContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    maxHeight: "80%",
  },
  duplicateHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  duplicateTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
  },
  duplicateMessage: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 12,
  },
  duplicateList: {
    maxHeight: 200,
  },
  duplicateCard: {
    backgroundColor: "#FEF3C7",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  duplicateCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    gap: 6,
  },
  duplicateDate: {
    fontSize: 13,
    color: "#92400E",
    fontWeight: "600",
  },
  duplicateReasonBadge: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 8,
    alignSelf: "flex-start",
  },
  duplicateReasonText: {
    fontSize: 12,
    color: "#DC2626",
    fontWeight: "600",
  },
  duplicateInfo: {
    fontSize: 13,
    color: "#92400E",
    marginBottom: 4,
  },
  duplicateRating: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 6,
  },
  duplicateRatingLabel: {
    fontSize: 13,
    color: "#92400E",
  },
  duplicateStars: {
    flexDirection: "row",
    gap: 2,
  },
  duplicateActions: {
    flexDirection: "row",
    marginTop: 16,
    gap: 12,
  },
  duplicateContinueButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#10B981",
    gap: 6,
  },
  duplicateContinueText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#10B981",
  },
  duplicateChangeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: "#EF4444",
    gap: 6,
  },
  duplicateChangeText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  // 🆕 下拉选择器样式
  dropdownButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 14,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  dropdownText: {
    fontSize: 15,
    color: "#111827",
    fontWeight: "500",
  },
  dropdownPlaceholder: {
    color: "#9CA3AF",
    fontWeight: "400",
  },

  // 🆕 选择器模态框样式
  pickerBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "flex-end",
  },
  pickerContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "60%",
    paddingBottom: 40,
  },
  pickerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
  },
  pickerCloseButton: {
    padding: 4,
  },
  pickerList: {
    flex: 1,
  },
  pickerOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  pickerOptionSelected: {
    backgroundColor: "#ECFDF5",
  },
  pickerOptionText: {
    fontSize: 16,
    color: "#374151",
  },
  pickerOptionTextSelected: {
    color: "#10B981",
    fontWeight: "600",
  },
};
