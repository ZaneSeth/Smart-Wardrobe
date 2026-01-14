import React from "react";
import { View, Text } from "react-native";

export function TryOnHeader({ insets, onMenuPress, changePhotoButton }) {
  return (
    <View
      style={{
        paddingTop: insets.top + 16,
        paddingHorizontal: 20,
        paddingBottom: 20,
        backgroundColor: "#FFFFFF",
        borderBottomWidth: 1,
        borderBottomColor: "#E5E7EB",
      }}
    >
      {/* Header with centered title and right button */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ fontSize: 24, fontWeight: "bold", color: "#111827" }}>
          虚拟试衣
        </Text>
        {changePhotoButton && (
          <View style={{ position: "absolute", right: 0, marginTop: 6 }}>
            {changePhotoButton}
          </View>
        )}
      </View>
    </View>
  );
}
