import { useState, useEffect } from "react";
import {
  fetchTestItems,
  getDisplayImageUrl,
  hasProcessedImage,
} from "./dataFetching";
import { checkUrlValidity } from "./urlValidation";
import { fixDuplicateUrls as fixUrls } from "./fixDuplicateUrls";

export function useGradientTest() {
  const [testItems, setTestItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imageLoadStates, setImageLoadStates] = useState({});
  const [fixing, setFixing] = useState(false);
  const [fixResults, setFixResults] = useState(null);

  useEffect(() => {
    loadTestItems();
  }, []);

  const loadTestItems = async () => {
    setLoading(true);
    try {
      const items = await fetchTestItems();
      setTestItems(items);
    } catch (error) {
      // Error already logged in fetchTestItems
    } finally {
      setLoading(false);
    }
  };

  const handleImageLoad = (itemId, success) => {
    setImageLoadStates((prev) => ({
      ...prev,
      [itemId]: success ? "loaded" : "error",
    }));
  };

  const fixDuplicateUrls = () => {
    fixUrls(setFixing, setFixResults, loadTestItems);
  };

  const duplicateUrlCount = testItems.filter(
    (item) => item.image_url === item.processed_image_url,
  ).length;

  return {
    testItems,
    loading,
    imageLoadStates,
    fixing,
    fixResults,
    duplicateUrlCount,
    loadTestItems,
    handleImageLoad,
    fixDuplicateUrls,
    getDisplayImageUrl,
    hasProcessedImage,
    checkUrlValidity,
  };
}
