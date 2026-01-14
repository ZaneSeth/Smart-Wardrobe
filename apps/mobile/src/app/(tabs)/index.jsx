import { Redirect } from "expo-router";

export default function TabsIndex() {
  // 使用组内完整路径重定向
  return <Redirect href="/(tabs)/wardrobe" />;
}
