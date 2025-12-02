import React, { useRef, useEffect } from 'react';
import { useBarcode } from '../../../hooks/useBarcode';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  onClose: () => void;
}

const BarcodeScanner: React.FC<BarcodeScannerProps> = ({ onScan, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const {
    isScanning,
    result,
    error,
    startScanning,
    stopScanning,
    clearError,
    clearResult
  } = useBarcode();

  useEffect(() => {
    if (videoRef.current && !isScanning) {
      startScanning(videoRef.current);
    }
    return () => {
      stopScanning();
    };
  }, []);

  useEffect(() => {
    if (result) {
      onScan(result.text);
      handleClose();
    }
  }, [result, onScan]);

  const handleClose = () => {
    stopScanning();
    clearResult();
    clearError();
    onClose();
  };

  const handleRetry = () => {
    clearError();
    if (videoRef.current) {
      startScanning(videoRef.current);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4" onClick={handleClose}>
      <div className="w-full max-w-xl bg-background text-foreground rounded-lg border" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-3 border-b">
          <h2 className="font-semibold">Scan Barcode</h2>
          <button 
            className="px-2 py-1 border rounded"
            onClick={handleClose}
            aria-label="Close scanner"
          >
            Close
          </button>
        </div>
        <div className="p-3">
          {error ? (
            <div className="text-center">
              <p className="text-sm mb-3">
                {error.includes('Permission') 
                  ? 'Camera permission is required to scan barcodes. Please allow camera access and try again.'
                  : 'Failed to start camera. Please check your camera permissions and try again.'
                }
              </p>
              <button 
                className="px-3 py-2 rounded bg-primary text-primary-foreground"
                onClick={handleRetry}
              >
                Try Again
              </button>
            </div>
          ) : (
            <div>
              <video
                ref={videoRef}
                className="w-full rounded border"
                autoPlay
                playsInline
                muted
                aria-label="Camera feed for barcode scanning"
              />
              <p className="text-center text-sm opacity-80 mt-2">
                Position the barcode within the frame to scan
              </p>
            </div>
          )}
        </div>
        <div className="p-3 border-t text-right">
          <button 
            className="px-3 py-2 rounded border"
            onClick={handleClose}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default BarcodeScanner;


