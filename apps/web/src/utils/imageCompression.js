export const getImageDimensions = (file) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.width, height: img.height });
    };
    img.onerror = () => {
      resolve({ width: 0, height: 0 });
    };

    if (file instanceof File) {
      const url = URL.createObjectURL(file);
      img.src = url;
    } else {
      img.src = file;
    }
  });
};

export const simulateMobileCompression = async (file, settings) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();

      img.onload = async () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        console.log("📱 移动端压缩逻辑开始:", {
          原始尺寸: `${width}x${height}`,
          原始文件大小: `${(file.size / 1024).toFixed(0)}KB (${(file.size / 1024 / 1024).toFixed(1)}MB)`,
          压缩设置: settings,
        });

        const fileSizeMB = file.size / 1024 / 1024;
        let targetWidth = settings.targetWidth1024;
        let compressionQuality = settings.quality;

        if (fileSizeMB > 5) {
          targetWidth = 600;
          compressionQuality = 0.6;
          console.log("🚨 超大文件检测 (>5MB) → 激进压缩", {
            目标宽度: targetWidth,
            初始质量: compressionQuality,
          });
        } else if (fileSizeMB > 3) {
          targetWidth = Math.round(settings.targetWidth800 * 0.8);
          compressionQuality = 0.65;
          console.log("⚠️ 大文件检测 (>3MB) → 强力压缩", {
            目标宽度: targetWidth,
            初始质量: compressionQuality,
          });
        } else if (width > 2000) {
          targetWidth = settings.targetWidth800;
          compressionQuality = 0.7;
          console.log("📏 大图片检测 (>2000px) → 压缩到", targetWidth);
        } else if (width > 1500) {
          targetWidth = settings.targetWidth900;
          compressionQuality = 0.75;
          console.log("📏 中等图片检测 (>1500px) → 压缩到", targetWidth);
        }

        if (width > settings.maxDimension || height > settings.maxDimension) {
          if (width > height) {
            height = (height / width) * settings.maxDimension;
            width = settings.maxDimension;
          } else {
            width = (width / height) * settings.maxDimension;
            height = settings.maxDimension;
          }
          console.log("🚫 超过最大尺寸限制，调整到:", `${width}x${height}`);
        }

        if (width > targetWidth) {
          height = (height / width) * targetWidth;
          width = targetWidth;
          console.log("🎯 应用目标宽度，最终尺寸:", `${width}x${height}`);
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const compressWithQuality = (quality) => {
          return new Promise((resolveBlob) => {
            canvas.toBlob((blob) => resolveBlob(blob), "image/jpeg", quality);
          });
        };

        let finalBlob = null;
        let currentQuality = compressionQuality;
        const targetFileSizeMB = 1.5;
        const minQuality = 0.3;
        let attempts = 0;
        const maxAttempts = 6;
        const compressionSteps = [];

        console.log(
          "🔄 开始迭代压缩，目标文件大小: <" + targetFileSizeMB + "MB",
        );

        while (attempts < maxAttempts) {
          const blob = await compressWithQuality(currentQuality);
          const blobSizeMB = blob.size / 1024 / 1024;
          const blobSizeKB = blob.size / 1024;

          const stepInfo = {
            attempt: attempts + 1,
            quality: currentQuality,
            sizeMB: blobSizeMB,
            sizeKB: blobSizeKB,
            success: blobSizeMB <= targetFileSizeMB,
          };

          compressionSteps.push(stepInfo);

          console.log(
            `  🔍 尝试 ${attempts + 1}: 质量=${currentQuality.toFixed(2)}, 大小=${blobSizeMB.toFixed(2)}MB (${blobSizeKB.toFixed(0)}KB) ${stepInfo.success ? "✅ 达标" : "❌ 过大"}`,
          );

          if (blobSizeMB <= targetFileSizeMB || currentQuality <= minQuality) {
            finalBlob = blob;
            if (stepInfo.success) {
              console.log(
                `  ✅ 压缩完成: 质量=${currentQuality.toFixed(2)}, 最终大小=${blobSizeMB.toFixed(2)}MB`,
              );
            } else {
              console.log(
                `  ⚠️ 已达最低质量: ${currentQuality.toFixed(2)}, 最终大小=${blobSizeMB.toFixed(2)}MB`,
              );
            }
            break;
          }

          currentQuality = Math.max(minQuality, currentQuality - 0.15);
          attempts++;
        }

        if (!finalBlob) {
          finalBlob = await compressWithQuality(minQuality);
          console.log(`  🔴 强制使用最低质量: ${minQuality}`);
        }

        if (!finalBlob) {
          reject(new Error("压缩失败：无法生成有效的blob"));
          return;
        }

        const compressedFile = new File([finalBlob], file.name, {
          type: "image/jpeg",
        });

        const compressionRatio =
          ((file.size - finalBlob.size) / file.size) * 100;
        const finalSizeKB = finalBlob.size / 1024;
        const finalSizeMB = finalBlob.size / 1024 / 1024;

        console.log("✅ 压缩报告:", {
          原始大小: `${(file.size / 1024).toFixed(0)}KB (${(file.size / 1024 / 1024).toFixed(1)}MB)`,
          压缩后大小: `${finalSizeKB.toFixed(0)}KB (${finalSizeMB.toFixed(2)}MB)`,
          压缩率: `${compressionRatio.toFixed(1)}%`,
          最终质量: currentQuality.toFixed(2),
          压缩尝试: `${attempts + 1}次`,
          达标状态: finalSizeMB <= targetFileSizeMB ? "✅ 达标" : "⚠️ 超标",
        });

        resolve({
          file: compressedFile,
          width: width,
          height: height,
          size: finalBlob.size,
          targetWidth,
          compressionQuality: currentQuality,
          compressionInfo: {
            appliedTargetWidth: targetWidth,
            appliedQuality: currentQuality,
            originalSize: file.size,
            compressedSize: finalBlob.size,
            compressionRatio: compressionRatio.toFixed(1),
            finalSizeKB: finalSizeKB.toFixed(0),
            finalSizeMB: finalSizeMB.toFixed(2),
            compressionAttempts: attempts + 1,
            targetSizeMB: targetFileSizeMB,
            isWithinTarget: finalSizeMB <= targetFileSizeMB,
            compressionSteps: compressionSteps,
            qualityRange: `${compressionQuality.toFixed(2)} → ${currentQuality.toFixed(2)}`,
          },
        });
      };

      img.onerror = () => reject(new Error("图片加载失败"));
      img.src = e.target.result;
    };

    reader.onerror = () => reject(new Error("文件读取失败"));
    reader.readAsDataURL(file);
  });
};

export const preCompressImageWeb = async (file, options = {}) => {
  const {
    targetSizeMB = 1.5,
    maxWidth = 2048,
    initialQuality = 0.8,
    minQuality = 0.3,
    maxAttempts = 5,
  } = options;

  console.log(`🎯 开始Web预压缩，目标大小: <${targetSizeMB}MB`);

  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    const img = new Image();

    img.onload = async () => {
      try {
        let currentQuality = initialQuality;
        let attempts = 0;
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = (height / width) * maxWidth;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        while (attempts < maxAttempts) {
          const blob = await new Promise((resolveBlob) => {
            canvas.toBlob(
              (blob) => resolveBlob(blob),
              "image/jpeg",
              currentQuality,
            );
          });

          const sizeMB = blob.size / 1024 / 1024;

          console.log(
            `  🔍 Web预压缩尝试 ${attempts + 1}: 质量=${currentQuality.toFixed(2)}, 大小=${sizeMB.toFixed(2)}MB`,
          );

          if (sizeMB <= targetSizeMB || currentQuality <= minQuality) {
            const compressedFile = new File([blob], file.name, {
              type: "image/jpeg",
            });

            console.log(
              `✅ Web预压缩完成: 最终大小=${sizeMB.toFixed(2)}MB, 质量=${currentQuality.toFixed(2)}`,
            );

            resolve({
              file: compressedFile,
              width,
              height,
              compressionInfo: {
                attempts: attempts + 1,
                finalQuality: currentQuality,
                isWithinTarget: sizeMB <= targetSizeMB,
                originalSize: file.size,
                compressedSize: blob.size,
              },
            });
            return;
          }

          currentQuality = Math.max(minQuality, currentQuality - 0.15);
          attempts++;
        }

        const finalBlob = await new Promise((resolveBlob) => {
          canvas.toBlob((blob) => resolveBlob(blob), "image/jpeg", minQuality);
        });

        const finalFile = new File([finalBlob], file.name, {
          type: "image/jpeg",
        });

        resolve({
          file: finalFile,
          width,
          height,
          compressionInfo: {
            attempts: maxAttempts,
            finalQuality: minQuality,
            isWithinTarget: false,
            originalSize: file.size,
            compressedSize: finalBlob.size,
          },
        });
      } catch (error) {
        reject(new Error(`Web预压缩失败: ${error.message}`));
      }
    };

    img.onerror = () => reject(new Error("图片加载失败"));
    img.src = URL.createObjectURL(file);
  });
};

export const uploadCompressedImage = async (file) => {
  try {
    console.log("📤 开始上传压缩图片...", {
      name: file.name,
      size: `${Math.round(file.size / 1024)}KB`,
      type: file.type,
    });

    const base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const response = await fetch("/api/upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        base64: base64,
        type: file.type,
        name: `diagnosis_${Date.now()}_${file.name}`,
        fileName: `diagnosis_${Date.now()}_${file.name}`,
        folder: "test-size-diagnosis",
        bucket: "clothing-images",
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`上传失败: ${response.status} - ${errorData}`);
    }

    const uploadData = await response.json();
    console.log("✅ 压缩图片上传成功:", uploadData.url);

    return uploadData;
  } catch (error) {
    console.error("❌ 压缩图片上传失败:", error);
    throw new Error(`图片上传失败: ${error.message}`);
  }
};

/**
 * 🚀 Web端三层防护预压缩 - 完全复制移动端逻辑
 * 和移动端 preCompressImage 保持一致的压缩策略
 */
export const preCompressImageWebAdvanced = async (file, options = {}) => {
  const {
    targetSizeMB = 0.8, // 🎯 800KB，和移动端一致
    minQuality = 0.2, // 最低质量0.2
    maxAttempts = 8, // 最多8次尝试
  } = options;

  console.log(`🎯 开始Web端三层防护预压缩，目标大小: <${targetSizeMB}MB`);

  try {
    // 🔍 第一步：获取原始文件信息
    const originalSizeMB = file.size / 1024 / 1024;
    const dimensions = await getImageDimensions(file);

    console.log(
      `📊 原始图片信息: 大小=${originalSizeMB.toFixed(2)}MB, 尺寸=${dimensions.width}x${dimensions.height}`,
    );

    // 🚀 智能检测：如果已经小于目标大小，跳过预压缩
    if (originalSizeMB <= targetSizeMB) {
      console.log(
        `✅ 图片大小已符合要求（${originalSizeMB.toFixed(2)}MB ≤ ${targetSizeMB}MB），跳过预压缩`,
      );
      return {
        file,
        skipped: true,
        reason: "already_small_enough",
        compressionInfo: {
          originalSize: file.size,
          compressedSize: file.size,
          compressionRatio: 0,
        },
      };
    }

    // 🎯 第二步：根据原始大小和尺寸，动态设置压缩策略（和移动端一致）
    let maxWidth;
    let initialQuality;

    if (originalSizeMB > 8) {
      // 超大文件 (>8MB) - 最激进策略
      maxWidth = 1200;
      initialQuality = 0.5;
      console.log("🚨 超大文件策略: 宽度=1200, 起始质量=0.5");
    } else if (originalSizeMB > 5) {
      // 大文件 (>5MB) - 激进策略
      maxWidth = 1400;
      initialQuality = 0.6;
      console.log("⚠️ 大文件策略: 宽度=1400, 起始质量=0.6");
    } else if (originalSizeMB > 3) {
      // 中大文件 (>3MB) - 中等策略
      maxWidth = 1600;
      initialQuality = 0.65;
      console.log("📏 中大文件策略: 宽度=1600, 起始质量=0.65");
    } else {
      // 普通文件 (1MB-3MB) - 温和策略
      maxWidth = 1800;
      initialQuality = 0.7;
      console.log("✅ 普通文件策略: 宽度=1800, 起始质量=0.7");
    }

    // 如果原始尺寸小于maxWidth，使用原始尺寸
    if (dimensions.width < maxWidth) {
      maxWidth = dimensions.width;
      console.log(`📐 原始尺寸较小，保持原始宽度: ${maxWidth}px`);
    }

    // 🔄 第三步：三层压缩策略（和移动端完全一致）
    return new Promise((resolve, reject) => {
      const img = new Image();

      img.onload = async () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        // 调整尺寸
        if (width > maxWidth) {
          height = (height / width) * maxWidth;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        let currentQuality = initialQuality;
        let currentWidth = maxWidth;
        let attempts = 0;
        const compressionSteps = [];

        while (attempts < maxAttempts) {
          // 如果需要缩小尺寸，重新绘制canvas
          if (currentWidth !== width) {
            const newHeight = (height / width) * currentWidth;
            canvas.width = currentWidth;
            canvas.height = newHeight;
            ctx.drawImage(img, 0, 0, currentWidth, newHeight);
            width = currentWidth;
            height = newHeight;
          }

          const blob = await new Promise((resolveBlob) => {
            canvas.toBlob(
              (blob) => resolveBlob(blob),
              "image/jpeg",
              currentQuality,
            );
          });

          const sizeMB = blob.size / 1024 / 1024;
          const sizeKB = blob.size / 1024;
          const status = sizeMB <= targetSizeMB ? "✅" : "❌";

          compressionSteps.push({
            attempt: attempts + 1,
            width: currentWidth,
            quality: currentQuality,
            sizeMB,
            sizeKB,
            success: sizeMB <= targetSizeMB,
          });

          console.log(
            `  🔍 尝试 ${attempts + 1}/${maxAttempts}: 宽=${currentWidth}px, 质量=${currentQuality.toFixed(2)}, 大小=${sizeMB.toFixed(2)}MB ${status}`,
          );

          // 检查是否达标
          if (sizeMB <= targetSizeMB) {
            const compressionRatio = (
              (1 - sizeMB / originalSizeMB) *
              100
            ).toFixed(1);
            console.log(
              `🎉 预压缩成功! ${originalSizeMB.toFixed(2)}MB → ${sizeMB.toFixed(2)}MB (压缩率: ${compressionRatio}%, base64后预计: ~${(sizeMB * 1.33).toFixed(2)}MB)`,
            );

            const compressedFile = new File([blob], file.name, {
              type: "image/jpeg",
            });

            resolve({
              file: compressedFile,
              width,
              height,
              compressionInfo: {
                originalSize: file.size,
                compressedSize: blob.size,
                compressionRatio,
                finalSizeMB: sizeMB.toFixed(2),
                finalQuality: currentQuality,
                finalWidth: currentWidth,
                attempts: attempts + 1,
                compressionSteps,
                estimatedBase64Size: (sizeMB * 1.33).toFixed(2) + "MB",
              },
            });
            return;
          }

          attempts++;

          // 🎯 三层压缩逻辑（和移动端完全一致）
          if (currentQuality > minQuality) {
            // 第一层：降低质量
            currentQuality = Math.max(minQuality, currentQuality - 0.1);
            console.log(`  📉 降低质量到: ${currentQuality.toFixed(2)}`);
          } else if (currentWidth > 800) {
            // 第二层：缩小尺寸，重置质量
            currentWidth = Math.max(800, Math.round(currentWidth * 0.85));
            currentQuality = Math.max(0.6, initialQuality * 0.8);
            console.log(
              `  📏 缩小尺寸到: ${currentWidth}px, 重置质量: ${currentQuality.toFixed(2)}`,
            );
          } else {
            // 第三层：极限压缩
            currentWidth = Math.max(600, currentWidth - 50);
            currentQuality = Math.max(minQuality, currentQuality - 0.05);
            console.log(
              `  🔥 极限压缩: 宽=${currentWidth}px, 质量=${currentQuality.toFixed(2)}`,
            );

            if (currentWidth <= 600 && currentQuality <= minQuality) {
              console.log(`⚠️ 已达压缩极限，使用当前结果`);
              break;
            }
          }
        }

        // 最后一次尝试：超激进压缩
        console.log("🔥 执行最后一次超激进压缩...");
        canvas.width = Math.max(600, currentWidth);
        canvas.height = (height / width) * canvas.width;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const finalBlob = await new Promise((resolveBlob) => {
          canvas.toBlob((blob) => resolveBlob(blob), "image/jpeg", minQuality);
        });

        const finalSizeMB = finalBlob.size / 1024 / 1024;
        const finalBase64MB = finalSizeMB * 1.33;

        console.log(
          `⚠️ 达到最大尝试次数，最终结果:`,
          `\n   📊 压缩后: ${finalSizeMB.toFixed(2)}MB (目标: ${targetSizeMB}MB)`,
          `\n   📤 base64后预计: ~${finalBase64MB.toFixed(2)}MB`,
          `\n   🎯 是否可能成功: ${finalBase64MB <= 2.0 ? "✅ 很可能" : "⚠️ 需观察"}`,
        );

        const compressedFile = new File([finalBlob], file.name, {
          type: "image/jpeg",
        });

        resolve({
          file: compressedFile,
          width: canvas.width,
          height: canvas.height,
          compressionInfo: {
            originalSize: file.size,
            compressedSize: finalBlob.size,
            compressionRatio: (
              (1 - finalSizeMB / originalSizeMB) *
              100
            ).toFixed(1),
            finalSizeMB: finalSizeMB.toFixed(2),
            finalQuality: minQuality,
            finalWidth: canvas.width,
            attempts: maxAttempts,
            compressionSteps,
            estimatedBase64Size: finalBase64MB.toFixed(2) + "MB",
            reachedLimit: true,
          },
        });
      };

      img.onerror = () => reject(new Error("图片加载失败"));
      img.src = URL.createObjectURL(file);
    });
  } catch (error) {
    console.error("❌ Web端三层防护预压缩失败:", error);
    throw new Error(`预压缩失败: ${error.message}`);
  }
};
