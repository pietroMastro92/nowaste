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
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Scan Barcode</h2>
          <button 
            className="modal-close"
            onClick={handleClose}
            aria-label="Close scanner"
          >
            ✕
          </button>
        </div>
        
        <div className="modal-body">
          {error ? (
            <div className="scanner-error">
              <p className="error-message">
                {error.includes('Permission') 
                  ? 'Camera permission is required to scan barcodes. Please allow camera access and try again.'
                  : 'Failed to start camera. Please check your camera permissions and try again.'
                }
              </p>
              <button 
                className="btn btn-primary"
                onClick={handleRetry}
              >
                Try Again
              </button>
            </div>
          ) : (
            <div className="barcode-scanner">
              <video
                ref={videoRef}
                className="barcode-video"
                autoPlay
                playsInline
                muted
                aria-label="Camera feed for barcode scanning"
              />
              <div className="barcode-overlay">
                <div className="barcode-viewfinder" />
              </div>
              <p className="scanner-instructions">
                Position the barcode within the frame to scan
              </p>
            </div>
          )}
        </div>
        
        <div className="modal-footer">
          <button 
            className="btn btn-secondary"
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