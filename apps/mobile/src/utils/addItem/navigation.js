import { router } from "expo-router";

export function handleBack(step, setStep, setImageUri, setProcessedImageUri) {
  if (step === "select") {
    router.back();
  } else {
    setStep("select");
    setImageUri(null);
    setProcessedImageUri(null);
  }
}
