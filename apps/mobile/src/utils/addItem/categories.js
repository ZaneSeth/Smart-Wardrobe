import { Alert } from "react-native";

export async function fetchCategories(setCategories) {
  try {
    const response = await fetch("/api/categories");
    if (!response.ok) throw new Error("Failed to fetch categories");
    const data = await response.json();
    setCategories(data.categories);
  } catch (error) {
    console.error("Error fetching categories:", error);
    Alert.alert("错误", "获取分类失败");
  }
}
