import React, { useRef, useState } from 'react';
import axios from 'axios';
import {
  Box,
  IconButton,
  Tooltip,
  CircularProgress,
  Chip,
  Alert
} from '@mui/material';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import { ENDPOINT_URL } from '../apiConfig';
import { compressImageFile } from '../utils/inspectionPhotoUtils';
import { useIsMobile } from '../utils/isMobile';

/**
 * Compact Camera / Image Search button + matched result chip for
 * Store Item Display and Parts Catalog (Read-Only) (Rule 198).
 */
function CatalogImageSearchControl({
  allowed = false,
  source = 'store-display',
  onMatchesFound,
  onClearMatches,
  activeLabel = '',
  activeCount = 0
}) {
  const inputRef = useRef(null);
  const isMobile = useIsMobile();
  const [searching, setSearching] = useState(false);
  const [errorText, setErrorText] = useState('');

  if (!allowed) {
    return null;
  }

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorText('');
    setSearching(true);
    try {
      const compressedDataUrl = await compressImageFile(file, 1024, 0.78);
      const res = await axios.post(`${ENDPOINT_URL}/items/search-by-image`, {
        image: compressedDataUrl,
        source
      });
      const data = res?.data || {};
      if (typeof onMatchesFound === 'function') {
        onMatchesFound({
          detectedLabel: data.detectedLabel || 'Item',
          suggestedSearchQuery: data.suggestedSearchQuery || '',
          matches: Array.isArray(data.matches) ? data.matches : []
        });
      }
    } catch (err) {
      const msg = err?.response?.data?.error || err?.message || 'Image search failed. Please try again.';
      setErrorText(msg);
    } finally {
      setSearching(false);
    }
  };

  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', verticalAlign: 'middle' }}>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture={isMobile ? 'environment' : undefined}
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      <Tooltip title={isMobile ? 'Search by Camera Photo' : 'Search Catalog by Image'}>
        <span>
          <IconButton
            color="primary"
            disabled={searching}
            onClick={() => inputRef.current && inputRef.current.click()}
            sx={{
              border: '1px solid #30368a',
              borderRadius: 1.5,
              color: '#30368a',
              bgcolor: '#f8fafc',
              height: 44,
              width: 44,
              '&:hover': { bgcolor: '#eef2ff' }
            }}
          >
            {searching ? <CircularProgress size={20} color="inherit" /> : <PhotoCameraIcon />}
          </IconButton>
        </span>
      </Tooltip>

      {activeLabel && (
        <Chip
          label={`Matched: ${activeLabel} (${activeCount} ${activeCount === 1 ? 'result' : 'results'})`}
          color="primary"
          variant="outlined"
          onDelete={() => {
            setErrorText('');
            if (typeof onClearMatches === 'function') onClearMatches();
          }}
          sx={{
            fontWeight: 600,
            bgcolor: '#eef2ff',
            borderColor: '#30368a',
            color: '#30368a'
          }}
        />
      )}

      {errorText && (
        <Alert
          severity="warning"
          onClose={() => setErrorText('')}
          sx={{ py: 0, px: 1.2, alignItems: 'center', fontSize: '0.8rem' }}
        >
          {errorText}
        </Alert>
      )}
    </Box>
  );
}

export default CatalogImageSearchControl;
