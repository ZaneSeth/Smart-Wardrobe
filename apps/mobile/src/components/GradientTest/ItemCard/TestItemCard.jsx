import React from "react";
import { View } from "react-native";
import { ItemHeader } from "./ItemHeader";
import { ImageComparison } from "./ImageComparison";
import { UrlAnalysis } from "./UrlAnalysis";
import { ItemStatus } from "./ItemStatus";
import { StatusBadges } from "./StatusBadges";

export function TestItemCard({
  item,
  displayUrl,
  hasProcessedImage,
  loadState,
  smartBackground,
  checkUrlValidity,
  onImageLoad,
  onImageError,
}) {
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
      }}
    >
      <ItemHeader name={item.name} id={item.id} />

      <ImageComparison
        item={item}
        displayUrl={displayUrl}
        hasProcessedImage={hasProcessedImage}
        onImageLoad={onImageLoad}
        onImageError={onImageError}
      />

      <View
        style={{
          backgroundColor: "#F9FAFB",
          borderRadius: 8,
          padding: 12,
          marginBottom: 8,
        }}
      >
        <UrlAnalysis
          item={item}
          displayUrl={displayUrl}
          checkUrlValidity={checkUrlValidity}
        />

        <ItemStatus
          loadState={loadState}
          smartBackground={smartBackground}
          item={item}
        />
      </View>

      <StatusBadges item={item} />
    </View>
  );
}
