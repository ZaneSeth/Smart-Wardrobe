import { Alert } from "react-native";

export async function takePicture(
  cameraRef,
  currentMode,
  setImageUri,
  setSelectedImages,
  setStep,
) {
  if (!cameraRef.current) return;

  try {
    const result = await cameraRef.current.takePictureAsync({
      quality: 0.8,
      base64: false,
    });

    if (currentMode === "batch_camera") {
      console.log("📷 Batch camera mode: adding photo to selectedImages");
      setSelectedImages((prev) => [
        ...prev,
        { uri: result.uri, filename: `batch-photo-${Date.now()}.jpg` },
      ]);
      setStep("batch");
    } else {
      console.log("📷 Single camera mode: setting imageUri and going to edit");
      setImageUri(result.uri);
      setStep("edit");
    }
  } catch (error) {
    console.error("Error taking picture:", error);
    Alert.alert("错误", "拍照失败");
  }
}

export function startSingleItemCamera(setCurrentMode, setStep) {
  console.log("🔄 Starting single item camera mode");
  console.log("📊 Current step before change:", setStep);
  console.log("📊 Current mode before change:", setCurrentMode);

  setCurrentMode("single");
  setStep("camera");

  console.log("📊 Step set to: camera");
  console.log("📊 Mode set to: single");
}

export function startBatchCamera(setCurrentMode, setStep) {
  console.log("🔄 Starting batch camera mode");
  setCurrentMode("batch_camera");
  setStep("camera");
}
