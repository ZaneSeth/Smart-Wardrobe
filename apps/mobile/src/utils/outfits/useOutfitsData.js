import { useState, useEffect, useCallback } from "react";
import { Alert } from "react-native";

export function useOutfitsData(selectedSeason) {
  const [outfits, setOutfits] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [favoriteGroups, setFavoriteGroups] = useState([]); // 新增：组合数据
  const [loading, setLoading] = useState(true);

  const fetchFavorites = useCallback(async () => {
    try {
      console.log("=== useOutfitsData fetchFavorites START ===");
      console.log("Fetching favorites for season:", selectedSeason);

      const url = `/api/favorites?season=${selectedSeason}`;
      console.log("Making request to URL:", url);

      const response = await fetch(url);

      console.log("Response received:", {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        url: response.url,
      });

      if (!response.ok) {
        console.error(
          "Failed to fetch favorites:",
          response.status,
          response.statusText,
        );

        const errorText = await response.text();
        console.error("Error response text:", errorText);
        throw new Error("Failed to fetch favorites");
      }

      const data = await response.json();
      console.log("Fetched favorites raw data:", data);
      console.log("Number of favorites:", data.favorites?.length || 0);

      if (data.favorites && data.favorites.length > 0) {
        console.log("First favorite item:", data.favorites[0]);
      }

      setFavorites(data.favorites || []);

      // 处理组合数据
      const groups = processFavoriteGroups(data.favorites || []);
      setFavoriteGroups(groups);

      console.log("=== useOutfitsData fetchFavorites SUCCESS ===");
    } catch (error) {
      console.error("=== useOutfitsData fetchFavorites ERROR ===");
      console.error("Error fetching favorites:", error);
      console.error("Error name:", error.name);
      console.error("Error message:", error.message);
      // 不显示错误，因为收藏功能是可选的
    } finally {
      setLoading(false);
      console.log("=== useOutfitsData fetchFavorites COMPLETE ===");
    }
  }, [selectedSeason]);

  // 处理收藏组合数据的函数
  const processFavoriteGroups = (favoritesData) => {
    console.log("=== processFavoriteGroups START ===");
    console.log("Processing favorites data:", favoritesData.length, "items");

    const groupsMap = new Map();
    const individualItems = [];

    // 按类别统计收藏数量，用于调试
    const categoryStats = {};

    favoritesData.forEach((item, index) => {
      // 统计类别信息
      if (!categoryStats[item.category_type]) {
        categoryStats[item.category_type] = { groups: 0, individuals: 0 };
      }

      console.log(`Processing item ${index + 1}:`, {
        id: item.id,
        name: item.name,
        category_type: item.category_type,
        group_id: item.group_id,
        group_name: item.group_name,
        is_group_cover: item.is_group_cover,
        rating: item.rating, // 新增：显示rating调试信息
      });

      if (item.group_id) {
        // 是组合的一部分
        if (!groupsMap.has(item.group_id)) {
          groupsMap.set(item.group_id, {
            group_id: item.group_id,
            group_name: item.group_name,
            category_type: item.category_type,
            season: item.season,
            items: [],
            cover_item: null,
            created_at: item.created_at,
            rating: item.rating || 0, // 新增：包含rating字段
          });
          categoryStats[item.category_type].groups++;
        }

        const group = groupsMap.get(item.group_id);
        group.items.push(item);

        // 更新组合的rating - 使用组合中任意一项的rating（因为同一组合的所有项目rating应该相同）
        if (item.rating !== undefined && item.rating !== null) {
          group.rating = item.rating;
        }

        // 设置封面项目
        if (item.is_group_cover) {
          group.cover_item = item;
        }
      } else {
        // 单独的收藏项目
        individualItems.push({
          ...item,
          is_individual: true,
        });
        categoryStats[item.category_type].individuals++;
      }
    });

    console.log("Category statistics:", categoryStats);

    // 确保每个组合都有封面项目
    groupsMap.forEach((group) => {
      if (!group.cover_item && group.items.length > 0) {
        group.cover_item = group.items[0];
        console.log(
          `Set cover for group ${group.group_name}:`,
          group.cover_item.name,
        );
      }
    });

    const groups = Array.from(groupsMap.values());
    console.log("Total groups found:", groups.length);

    // 新增：调试rating数据
    console.log(
      "Groups with ratings:",
      groups.map((g) => ({
        group_name: g.group_name,
        rating: g.rating,
        category_type: g.category_type,
      })),
    );

    // 按照类别和编号排序组合
    groups.sort((a, b) => {
      // 首先按类别排序
      if (a.category_type !== b.category_type) {
        return a.category_type.localeCompare(b.category_type);
      }

      // 同类别内按编号排序（数字）
      const getNumber = (groupName) => {
        if (!groupName) return 999999; // 没有编号的排到最后
        const match = groupName.match(/(\d+)$/);
        return match ? parseInt(match[1], 10) : 999999;
      };

      const numA = getNumber(a.group_name);
      const numB = getNumber(b.group_name);

      // 按数字升序排列
      if (numA !== numB) {
        return numA - numB;
      }

      // 如果数字相同，按字符串排序（备用）
      return (a.group_name || "").localeCompare(b.group_name || "");
    });

    // 单独项目也按创建时间排序
    individualItems.sort((a, b) => {
      return new Date(a.created_at) - new Date(b.created_at);
    });

    console.log(
      "Processed favorite groups:",
      groups.map((g) => ({
        group_name: g.group_name,
        category_type: g.category_type,
        items_count: g.items.length,
      })),
    );

    console.log(
      "Individual favorites:",
      individualItems.map((i) => ({
        name: i.name,
        category_type: i.category_type,
      })),
    );

    // 返回组合和单独项目的合并数组，保持类别内的排序
    const result = [...groups, ...individualItems];

    console.log("Final result count:", result.length);
    console.log("=== processFavoriteGroups END ===");

    return result;
  };

  const fetchOutfits = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/outfits");
      if (!response.ok) throw new Error("Failed to fetch outfits");
      const data = await response.json();

      // 根据选择的季节过滤搭配
      const filteredOutfits = data.outfits.filter((outfit) => {
        return outfit.season === selectedSeason || !outfit.season; // 兼容没有季节信息的旧数据
      });

      setOutfits(filteredOutfits);
    } catch (error) {
      console.error("Error fetching outfits:", error);
      Alert.alert("错误", "获取搭配失败");
    } finally {
      setLoading(false);
    }
  }, [selectedSeason]);

  useEffect(() => {
    fetchOutfits();
    fetchFavorites();
  }, [fetchOutfits, fetchFavorites]);

  const deleteOutfit = async (outfitId) => {
    Alert.alert("删除搭配", "确定要删除这个搭配吗？", [
      { text: "取消", style: "cancel" },
      {
        text: "删除",
        style: "destructive",
        onPress: async () => {
          try {
            const response = await fetch(`/api/outfits/${outfitId}`, {
              method: "DELETE",
            });
            if (!response.ok) throw new Error("Failed to delete outfit");

            setOutfits(outfits.filter((outfit) => outfit.id !== outfitId));
            Alert.alert("成功", "搭配已删除");
          } catch (error) {
            console.error("Error deleting outfit:", error);
            Alert.alert("错误", "删除失败");
          }
        },
      },
    ]);
  };

  const handleRemoveFromFavorites = async (item) => {
    try {
      const response = await fetch(`/api/favorites/${item.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("删除收藏失败");
      }

      Alert.alert("成功", "已从收藏中移除");
      // 重新获取收藏列表
      fetchFavorites();
    } catch (error) {
      console.error("删除收藏失败:", error);
      throw error;
    }
  };

  return {
    outfits,
    favorites,
    favoriteGroups, // 新增：返回处理后的组合数据
    loading,
    deleteOutfit,
    fetchOutfits,
    fetchFavorites,
    handleRemoveFromFavorites,
  };
}
