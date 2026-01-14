import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { CameraView } from "expo-camera";
import { X, Camera, RotateCw } from "lucide-react-native";

export function CameraStep({
  cameraRef,
  permission,
  facing,
  onRequestPermission,
  onClose,
  onTakePicture,
  onFlipCamera,
}) {
  if (!permission) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ color: "#6B7280" }}>正在请求相机权限...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 40,
        }}
      >
        <Text
          style={{
            fontSize: 18,
            color: "#111827",
            marginBottom: 20,
            textAlign: "center",
          }}
        >
          需要相机权限
        </Text>
        <TouchableOpacity
          style={{
            backgroundColor: "#F59E0B",
            paddingVertical: 16,
            paddingHorizontal: 32,
            borderRadius: 12,
          }}
          onPress={onRequestPermission}
        >
          <Text style={{ fontSize: 16, fontWeight: "600", color: "#FFFFFF" }}>
            授权相机访问
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <CameraView ref={cameraRef} style={{ flex: 1 }} facing={facing}>
        <View
          style={{
            flex: 1,
            backgroundColor: "transparent",
            flexDirection: "row",
          }}
        >
          <View
            style={{
              position: "absolute",
              bottom: 60,
              left: 0,
              right: 0,
              flexDirection: "row",
              justifyContent: "space-around",
              alignItems: "center",
              paddingHorizontal: 40,
            }}
          >
            <TouchableOpacity
              style={{
                backgroundColor: "rgba(255,255,255,0.2)",
                borderRadius: 50,
                padding: 16,
              }}
              onPress={onClose}
            >
              <X size={24} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 50,
                padding: 20,
                borderWidth: 4,
                borderColor: "rgba(255,255,255,0.3)",
              }}
              onPress={onTakePicture}
            >
              <Camera size={32} color="#374151" />
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                backgroundColor: "rgba(255,255,255,0.2)",
                borderRadius: 50,
                padding: 16,
              }}
              onPress={onFlipCamera}
            >
              <RotateCw size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </CameraView>
    </View>
  );
}
