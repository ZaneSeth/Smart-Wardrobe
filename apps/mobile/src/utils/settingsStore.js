import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

// 尺码标准存储 key
const SIZE_STANDARD_KEY = "@wardrobe_size_standard";
// 🔥 自定义存放地点存储 key
const CUSTOM_STORAGE_LOCATIONS_KEY = "@wardrobe_custom_storage_locations";

// 🔥 最常用的3个默认存放地点（参考美国欧洲房间布局和生活习惯）
const DEFAULT_STORAGE_LOCATIONS = [
  "Master Bedroom Closet", // 主卧衣柜
  "Walk-in Closet", // 步入式衣帽间
  "Guest Room Closet", // 客房衣柜
];

// 创建设置 store
const useSettingsStore = create((set, get) => ({
  // 尺码标准：'US' = 美标, 'EU' = 欧标
  sizeStandard: "US", // 默认美标

  // 🔥 自定义存放地点列表
  customStorageLocations: [],

  // 设置尺码标准
  setSizeStandard: async (standard) => {
    try {
      await AsyncStorage.setItem(SIZE_STANDARD_KEY, standard);
      set({ sizeStandard: standard });
    } catch (error) {
      console.error("❌ 保存尺码标准失败:", error);
    }
  },

  // 加载尺码标准
  loadSizeStandard: async () => {
    try {
      const saved = await AsyncStorage.getItem(SIZE_STANDARD_KEY);
      if (saved) {
        set({ sizeStandard: saved });
      }
    } catch (error) {
      console.error("❌ 加载尺码标准失败:", error);
    }
  },

  // 🔥 添加自定义存放地点
  addCustomStorageLocation: async (location) => {
    try {
      const current = get().customStorageLocations;
      // 防止重复
      if (current.includes(location)) {
        return false;
      }
      const updated = [...current, location];
      await AsyncStorage.setItem(
        CUSTOM_STORAGE_LOCATIONS_KEY,
        JSON.stringify(updated),
      );
      set({ customStorageLocations: updated });
      return true;
    } catch (error) {
      console.error("❌ 添加自定义存放地点失败:", error);
      return false;
    }
  },

  // 🔥 删除自定义存放地点
  removeCustomStorageLocation: async (location) => {
    try {
      const current = get().customStorageLocations;
      const updated = current.filter((item) => item !== location);
      await AsyncStorage.setItem(
        CUSTOM_STORAGE_LOCATIONS_KEY,
        JSON.stringify(updated),
      );
      set({ customStorageLocations: updated });
      return true;
    } catch (error) {
      console.error("❌ 删除自定义存放地点失败:", error);
      return false;
    }
  },

  // 🔥 加载自定义存放地点
  loadCustomStorageLocations: async () => {
    try {
      const saved = await AsyncStorage.getItem(CUSTOM_STORAGE_LOCATIONS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        set({ customStorageLocations: parsed });
      } else {
        // 🔥 首次加载时，将默认地点添加到自定义列表中
        set({ customStorageLocations: [...DEFAULT_STORAGE_LOCATIONS] });
        await AsyncStorage.setItem(
          CUSTOM_STORAGE_LOCATIONS_KEY,
          JSON.stringify(DEFAULT_STORAGE_LOCATIONS),
        );
      }
    } catch (error) {
      console.error("❌ 加载自定义存放地点失败:", error);
    }
  },

  // 🔥 获取所有存放地点（现在全部来自 customStorageLocations）
  getAllStorageLocations: () => {
    const { customStorageLocations } = get();
    return customStorageLocations;
  },

  // 🔥 获取常用存放地点（默认的3个）
  getCommonStorageLocations: () => {
    return DEFAULT_STORAGE_LOCATIONS;
  },
}));

export default useSettingsStore;
