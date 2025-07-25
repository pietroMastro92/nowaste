import { useState, useRef, useCallback } from 'react';
import { BarcodeResult } from '../types';
import barcodeScanner from '../services/barcode';

interface UseBarcodeReturn {
  isScanning: boolean;
  result: BarcodeResult | null;
  error: string | null;
  startScanning: (videoElement: HTMLVideoElement) => Promise<void>;
  stopScanning: () => void;
  scanImage: (file: File) => Promise<void>;
  clearResult: () => void;
  clearError: () => void;
}

export const useBarcode = (): UseBarcodeReturn => {
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<BarcodeResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const clearResult = useCallback(() => {
    setResult(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const handleResult = useCallback((scanResult: BarcodeResult) => {
    setResult(scanResult);
    setIsScanning(false);
    barcodeScanner.stopScanning();
  }, []);

  const handleError = useCallback((scanError: Error) => {
    // Don't show errors for normal scanning process
    if (scanError.message.includes('No MultiFormat Readers')) {
      return;
    }
    console.error('Barcode scan error:', scanError);
  }, []);

  const startScanning = useCallback(async (videoElement: HTMLVideoElement) => {
    try {
      setError(null);
      setResult(null);
      setIsScanning(true);
      videoRef.current = videoElement;

      await barcodeScanner.startScanning(
        videoElement,
        handleResult,
        handleError
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to start scanning';
      setError(errorMessage);
      setIsScanning(false);
    }
  }, [handleResult, handleError]);

  const stopScanning = useCallback(() => {
    setIsScanning(false);
    barcodeScanner.stopScanning();
  }, []);

  const scanImage = useCallback(async (file: File) => {
    try {
      setError(null);
      setResult(null);
      
      const scanResult = await barcodeScanner.scanImage(file);
      setResult(scanResult);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to scan image';
      setError(errorMessage);
    }
  }, []);

  return {
    isScanning,
    result,
    error,
    startScanning,
    stopScanning,
    scanImage,
    clearResult,
    clearError
  };
}; 