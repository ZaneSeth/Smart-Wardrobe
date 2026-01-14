import React from "react";
import { Text } from "react-native";

export function ItemHeader({ name, id }) {
  return (
    <Text
      style={{
        fontSize: 16,
        fontWeight: "600",
        color: "#111827",
        marginBottom: 12,
        textAlign: "center",
      }}
    >
      {name || "未命名"} (ID: {id})
    </Text>
  );
}
