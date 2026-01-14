import { Tabs } from "expo-router";
import { Shirt, Wand2, Heart } from "lucide-react-native";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#fff",
          borderTopWidth: 1,
          borderColor: "#E5E7EB",
          paddingTop: 12,
          paddingBottom: 24,
          height: 85,
        },
        tabBarActiveTintColor: "#F59E0B",
        tabBarInactiveTintColor: "#6B7280",
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "500",
          marginTop: 4,
          marginBottom: 4,
        },
        tabBarIconStyle: {
          marginTop: 6,
        },
      }}
    >
      {/* 主要Tab页面 */}
      <Tabs.Screen
        name="wardrobe"
        options={{
          title: "衣橱",
          tabBarIcon: ({ color, size }) => <Shirt color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="try-on"
        options={{
          title: "试衣",
          tabBarIcon: ({ color, size }) => <Wand2 color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="outfits"
        options={{
          title: "收藏",
          tabBarIcon: ({ color, size }) => <Heart color={color} size={24} />,
        }}
      />

      {/* 隐藏的功能页面 - 通过菜单访问 */}
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="add-item" options={{ href: null }} />
      <Tabs.Screen name="profile" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
      <Tabs.Screen name="storage-location-manager" options={{ href: null }} />
      <Tabs.Screen name="wear-diary" options={{ href: null }} />
    </Tabs>
  );
}
