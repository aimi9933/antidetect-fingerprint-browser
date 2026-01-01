/**
 * Profile service for business logic
 */

export class ProfileService {
  /**
   * Generate default fingerprint for a new profile
   */
  static generateDefaultFingerprint() {
    return {
      userAgent: this.getRandomUserAgent(),
      screenResolution: [1920, 1080] as [number, number],
      timezone: this.getRandomTimezone(),
      language: 'en-US',
      hardwareConcurrency: this.getRandomCores(),
      deviceMemory: this.getRandomMemory(),
      platformName: 'Win32',
      canvasFingerprint: this.generateCanvasFingerprint(),
      webglRenderer: this.getRandomWebGLRenderer(),
      audioContext: {
        sampleRate: 48000,
        channels: 2,
      },
      fonts: this.getRandomFonts(),
      acceptLanguage: 'en-US,en;q=0.9',
      referrerPolicy: 'strict-origin-when-cross-origin',
      cookiePolicy: '1',
      webrtcIPHandling: 'default' as const,
    };
  }

  private static getRandomUserAgent(): string {
    const agents = [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
    ];
    return agents[Math.floor(Math.random() * agents.length)];
  }

  private static getRandomTimezone(): string {
    const timezones = ['America/New_York', 'America/Los_Angeles', 'Europe/London', 'Asia/Tokyo'];
    return timezones[Math.floor(Math.random() * timezones.length)];
  }

  private static getRandomCores(): number {
    return [2, 4, 6, 8, 12, 16][Math.floor(Math.random() * 6)];
  }

  private static getRandomMemory(): number {
    return [2, 4, 8, 16][Math.floor(Math.random() * 4)];
  }

  private static generateCanvasFingerprint(): string {
    return Math.random().toString(36).substring(2);
  }

  private static getRandomWebGLRenderer(): string {
    const renderers = [
      'ANGLE (Intel(R) UHD Graphics Direct3D11 vs_5_0 ps_5_0)',
      'ANGLE (NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0)',
      'ANGLE (AMD Radeon RX 580 Series Direct3D11 vs_5_0 ps_5_0)',
    ];
    return renderers[Math.floor(Math.random() * renderers.length)];
  }

  private static getRandomFonts(): string[] {
    const fonts = [
      'Arial',
      'Times New Roman',
      'Courier New',
      'Verdana',
      'Georgia',
      'Palatino',
      'Garamond',
      'Bookman',
      'Comic Sans MS',
      'Trebuchet MS',
    ];
    return fonts.sort(() => Math.random() - 0.5).slice(0, 5 + Math.floor(Math.random() * 5));
  }
}
