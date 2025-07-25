import { BrowserMultiFormatReader } from '@zxing/library';
import { BarcodeResult } from '../types';

export class BarcodeScanner {
  private codeReader: BrowserMultiFormatReader;
  private scanning = false;
  private videoElement: HTMLVideoElement | null = null;
  private stream: MediaStream | null = null;

  constructor() {
    this.codeReader = new BrowserMultiFormatReader();
    
    // Note: setHints is not available in newer versions of @zxing/library
    // The library will use default hints which work well for most cases
  }

  /**
   * Check if camera access is available
   */
  async isCameraAvailable(): Promise<boolean> {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices.some(device => device.kind === 'videoinput');
    } catch (error) {
      console.error('Error checking camera availability:', error);
      return false;
    }
  }

  /**
   * Get available video input devices
   */
  async getVideoDevices(): Promise<MediaDeviceInfo[]> {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices.filter(device => device.kind === 'videoinput');
    } catch (error) {
      console.error('Error getting video devices:', error);
      return [];
    }
  }

  /**
   * Start continuous barcode scanning
   */
  async startScanning(
    videoElement: HTMLVideoElement,
    onResult: (result: BarcodeResult) => void,
    onError?: (error: Error) => void,
    deviceId?: string
  ): Promise<void> {
    if (this.scanning) {
      throw new Error('Scanner is already running');
    }

    this.videoElement = videoElement;
    this.scanning = true;

    try {
      // Get preferred camera (back camera on mobile)
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
          ...(deviceId && { deviceId: { exact: deviceId } })
        }
      };

      this.stream = await navigator.mediaDevices.getUserMedia(constraints);
      videoElement.srcObject = this.stream;

      // Start scanning
      this.codeReader.decodeFromVideoDevice(
        deviceId || null,
        videoElement,
        (result, error) => {
          if (result) {
            onResult({
              text: result.getText(),
              format: result.getBarcodeFormat().toString()
            });
          }
          if (error && onError) {
            onError(error);
          }
        }
      );
    } catch (error) {
      this.scanning = false;
      if (onError) {
        onError(error as Error);
      }
      throw error;
    }
  }

  /**
   * Stop scanning and release camera
   */
  stopScanning(): void {
    if (!this.scanning) return;

    this.scanning = false;

    // Stop the code reader
    this.codeReader.reset();

    // Stop video stream
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }

    // Clear video element
    if (this.videoElement) {
      this.videoElement.srcObject = null;
      this.videoElement = null;
    }
  }

  /**
   * Scan a single image file
   */
  async scanImage(imageFile: File): Promise<BarcodeResult> {
    try {
      // Create image URL for the file
      const imageUrl = URL.createObjectURL(imageFile);
      const result = await this.codeReader.decodeFromImage(undefined, imageUrl);
      URL.revokeObjectURL(imageUrl); // Clean up the URL
      return {
        text: result.getText(),
        format: result.getBarcodeFormat().toString()
      };
    } catch (error) {
      throw new Error('No barcode found in image');
    }
  }

  /**
   * Scan from image URL
   */
  async scanImageUrl(imageUrl: string): Promise<BarcodeResult> {
    try {
      const result = await this.codeReader.decodeFromImageUrl(imageUrl);
      return {
        text: result.getText(),
        format: result.getBarcodeFormat().toString()
      };
    } catch (error) {
      throw new Error('No barcode found in image');
    }
  }

  /**
   * Check if scanning is currently active
   */
  isScanning(): boolean {
    return this.scanning;
  }

  /**
   * Reset the scanner
   */
  reset(): void {
    this.stopScanning();
    this.codeReader.reset();
  }

  /**
   * Get supported formats
   */
  getSupportedFormats(): string[] {
    return [
      'EAN_13',
      'EAN_8', 
      'UPC_A',
      'UPC_E',
      'CODE_128',
      'CODE_39',
      'QR_CODE'
    ];
  }
}

// Singleton instance
export const barcodeScanner = new BarcodeScanner();
export default barcodeScanner; 