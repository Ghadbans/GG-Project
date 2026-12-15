import React, { useEffect, useRef, useState } from 'react';
import { Avatar } from '@mui/material';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import axios from 'axios';
import { ENDPOINT_URL } from '../apiConfig';
import { normalizeImageDataUrl } from '../utils/formatUtils';
import { normalizeImageSrc } from '../utils/imageSrcUtils';

// In-memory module cache + in-flight deduplication + bounded concurrency queue
// Prevents ERR_INSUFFICIENT_RESOURCES when many rows render simultaneously.
const itemImageCache = new Map();
const inFlightRequests = new Map();
const MAX_CONCURRENT_FETCHES = 6;
let activeFetches = 0;
const fetchQueue = [];

function runNextInQueue() {
  while (activeFetches < MAX_CONCURRENT_FETCHES && fetchQueue.length > 0) {
    const task = fetchQueue.shift();
    activeFetches++;
    task().finally(() => {
      activeFetches--;
      runNextInQueue();
    });
  }
}

function fetchItemThumbnailDeduplicated(itemId) {
  const key = String(itemId);
  if (itemImageCache.has(key)) {
    return Promise.resolve(itemImageCache.get(key));
  }
  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }
  const promise = new Promise((resolve) => {
    fetchQueue.push(async () => {
      try {
        const res = await axios.get(`${ENDPOINT_URL}/get-item/${itemId}`);
        const item = res.data?.data;
        const url = normalizeImageDataUrl(item?.data, item?.contentType);
        itemImageCache.set(key, url);
        resolve(url);
      } catch (err) {
        itemImageCache.set(key, null);
        resolve(null);
      } finally {
        inFlightRequests.delete(key);
      }
    });
    runNextInQueue();
  });
  inFlightRequests.set(key, promise);
  return promise;
}

const ItemThumbnail = ({ itemId, initialData, initialType }) => {
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(
    () => typeof IntersectionObserver === 'undefined'
  );
  const [src, setSrc] = useState(() => {
    const initialUrl = normalizeImageDataUrl(initialData, initialType);
    if (initialUrl) {
      if (itemId) itemImageCache.set(String(itemId), initialUrl);
      return initialUrl;
    }
    if (itemId && itemImageCache.has(String(itemId))) {
      return itemImageCache.get(String(itemId));
    }
    return null;
  });

  useEffect(() => {
    if (isVisible) return undefined;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '150px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible]);

  useEffect(() => {
    let isMounted = true;
    const initialUrl = normalizeImageDataUrl(initialData, initialType);
    if (initialUrl) {
      if (itemId) itemImageCache.set(String(itemId), initialUrl);
      setSrc(initialUrl);
      return undefined;
    }

    if (!itemId || itemId === 'undefined' || itemId === 'null') {
      setSrc(null);
      return undefined;
    }

    const key = String(itemId);
    if (itemImageCache.has(key)) {
      setSrc(itemImageCache.get(key));
      return undefined;
    }

    if (!isVisible) return undefined;

    fetchItemThumbnailDeduplicated(itemId).then((url) => {
      if (isMounted) {
        setSrc(url);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [itemId, initialData, initialType, isVisible]);

  return (
    <span ref={containerRef} style={{ display: 'inline-flex' }}>
      <Avatar
        variant="rounded"
        src={normalizeImageSrc(src) || undefined}
        imgProps={{ onError: () => setSrc(null) }}
        sx={{ width: 80, height: 80, backgroundColor: '#f0f0f0', border: '1px solid #ddd' }}
      >
        {!src && <ShoppingCartOutlinedIcon sx={{ fontSize: 40, color: '#999' }} />}
      </Avatar>
    </span>
  );
};

export default ItemThumbnail;
