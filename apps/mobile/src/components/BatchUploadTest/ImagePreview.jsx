import { View, Text, ScrollView, Image } from "react-native";

export function ImagePreview({ selectedImages }) {
  if (selectedImages.length === 0) {
    return null;
  }

  return (
    <View style={{ padding: 16, paddingTop: 0 }}>
      <Text
        style={{
          fontSize: 16,
          fontWeight: "600",
          color: "#374151",
          marginBottom: 12,
        }}
      >
        📸 已选图片
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ gap: 8 }}
      >
        {selectedImages.map((img, index) => (
          <Image
            key={index}
            source={{ uri: img.uri }}
            style={{
              width: 100,
              height: 100,
              borderRadius: 8,
              marginRight: 8,
            }}
          />
        ))}
      </ScrollView>
    </View>
  );
}
