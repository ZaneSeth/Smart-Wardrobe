import { TouchableOpacity, Text, View } from "react-native";

export function TestButton({
  onPress,
  disabled,
  icon: Icon,
  title,
  subtitle,
  backgroundColor,
  subtitleColor,
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={{
        backgroundColor,
        padding: 16,
        borderRadius: 12,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <Icon size={20} color="#fff" />
      {subtitle ? (
        <View style={{ flex: 1 }}>
          <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>
            {title}
          </Text>
          <Text
            style={{
              color: subtitleColor || "#FEE2E2",
              fontSize: 12,
              marginTop: 2,
            }}
          >
            {subtitle}
          </Text>
        </View>
      ) : (
        <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}
