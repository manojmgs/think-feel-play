/**
 * User Metadata Service
 * Collects device info, location, and session data for Firebase tracking
 * Optimized to minimize Firebase reads/writes
 */

export interface UserMetadata {
  deviceType: 'Mobile' | 'Tablet' | 'Desktop';
  platform: string;
  language: string;
  screen: string;
  userAgent: string;
  ip?: string;
  city?: string;
  country?: string;
  countryCode?: string;
  timezone?: string;
  timestamp: number;
}

export interface GeoLocation {
  ip: string;
  city: string;
  country: string;
  countryCode: string;
  timezone: string;
  latitude?: number;
  longitude?: number;
}

class UserMetadataService {
  private cachedGeoLocation: GeoLocation | null = null;
  private geoLocationFetched = false;

  /**
   * Get device type based on screen size and user agent
   */
  private getDeviceType(): 'Mobile' | 'Tablet' | 'Desktop' {
    const ua = navigator.userAgent.toLowerCase();
    const width = window.screen.width;

    if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
      return 'Tablet';
    }
    if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
      return 'Mobile';
    }
    if (width < 768) {
      return 'Mobile';
    }
    if (width < 1024) {
      return 'Tablet';
    }
    return 'Desktop';
  }

  /**
   * Get basic device metadata (no API calls)
   */
  getBasicMetadata(): Omit<UserMetadata, 'ip' | 'city' | 'country' | 'countryCode' | 'timezone'> {
    return {
      deviceType: this.getDeviceType(),
      platform: navigator.platform || 'Unknown',
      language: navigator.language || 'en-US',
      screen: `${window.screen.width}x${window.screen.height}`,
      userAgent: navigator.userAgent,
      timestamp: Date.now(),
    };
  }

  /**
   * Fetch geolocation from IP (cached for session)
   * Uses ipapi.co free API (no API key required for basic usage)
   */
  async getGeoLocation(): Promise<GeoLocation | null> {
    // Return cached if already fetched
    if (this.geoLocationFetched) {
      console.log('[UserMetadata] Using cached geolocation:', this.cachedGeoLocation);
      return this.cachedGeoLocation;
    }

    console.log('[UserMetadata] Fetching geolocation from API...');

    try {
      // Try ipapi.co (free tier: 1000 requests/day)
      const response = await fetch('https://ipapi.co/json/', {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });

      console.log('[UserMetadata] API response status:', response.status);

      if (!response.ok) {
        throw new Error(`Geolocation API failed with status ${response.status}`);
      }

      const data = await response.json();
      console.log('[UserMetadata] API response data:', data);

      this.cachedGeoLocation = {
        ip: data.ip || 'Unknown',
        city: data.city || 'Unknown',
        country: data.country_name || 'Unknown',
        countryCode: data.country_code || 'XX',
        timezone: data.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
        latitude: data.latitude,
        longitude: data.longitude,
      };

      this.geoLocationFetched = true;
      console.log('[UserMetadata] ✅ Geolocation fetched successfully:', this.cachedGeoLocation);
      return this.cachedGeoLocation;

    } catch (error) {
      console.error('[UserMetadata] ❌ Failed to fetch geolocation:', error);

      // Fallback: at least get timezone
      this.cachedGeoLocation = {
        ip: 'Unknown',
        city: 'Unknown',
        country: 'Unknown',
        countryCode: 'XX',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      };

      this.geoLocationFetched = true;
      console.log('[UserMetadata] Using fallback geolocation:', this.cachedGeoLocation);
      return this.cachedGeoLocation;
    }
  }

  /**
   * Get complete metadata (with geolocation)
   * Only call this once per session to minimize API calls
   */
  async getCompleteMetadata(): Promise<UserMetadata> {
    const basic = this.getBasicMetadata();
    const geo = await this.getGeoLocation();

    return {
      ...basic,
      ip: geo?.ip,
      city: geo?.city,
      country: geo?.country,
      countryCode: geo?.countryCode,
      timezone: geo?.timezone,
    };
  }

  /**
   * Clear cached geolocation (useful for testing)
   */
  clearCache(): void {
    this.cachedGeoLocation = null;
    this.geoLocationFetched = false;
  }
}

export const userMetadataService = new UserMetadataService();

