import { BrowserMultiFormatReader } from '@zxing/library';
import { BarcodeResult } from '../types';

export class BarcodeScanner {
  private codeReader: BrowserMultiFormatReader;
  private scanning = false;
  private videoElement: HTMLVideoElement | null = null;
  private stream: MediaStream | null = null;

  constructor() {
    this.codeReader = new BrowserMultiFormatReader();
  }

  async isCameraAvailable(): Promise<boolean> {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices.some(device => device.kind === 'videoinput');
    } catch {
      return false;
    }
  }

  async getVideoDevices(): Promise<MediaDeviceInfo[]> {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices.filter(device => device.kind === 'videoinput');
    } catch {
      return [];
    }
  }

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
      if (onError) onError(error as Error);
      throw error;
    }
  }

  stopScanning(): void {
    if (!this.scanning) return;
    this.scanning = false;
    this.codeReader.reset();
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    if (this.videoElement) {
      this.videoElement.srcObject = null;
      this.videoElement = null;
    }
  }

  async scanImage(imageFile: File): Promise<BarcodeResult> {
    const imageUrl = URL.createObjectURL(imageFile);
    try {
      const result = await this.codeReader.decodeFromImage(undefined, imageUrl);
      return {
        text: result.getText(),
        format: result.getBarcodeFormat().toString()
      };
    } finally {
      URL.revokeObjectURL(imageUrl);
    }
  }

  async scanImageUrl(imageUrl: string): Promise<BarcodeResult> {
    const result = await this.codeReader.decodeFromImageUrl(imageUrl);
    return {
      text: result.getText(),
      format: result.getBarcodeFormat().toString()
    };
  }

  isScanning(): boolean {
    return this.scanning;
  }

  reset(): void {
    this.stopScanning();
    this.codeReader.reset();
  }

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

export const barcodeScanner = new BarcodeScanner();
export default barcodeScanner;


