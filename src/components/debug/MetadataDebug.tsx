/**
 * Debug Component for Testing Metadata Collection
 * Add this temporarily to test geolocation API
 */

import { useState } from 'react';
import { userMetadataService, UserMetadata } from '@/services/UserMetadataService';
import { Button } from '@/components/ui/button';

export const MetadataDebug = () => {
  const [metadata, setMetadata] = useState<UserMetadata | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const testMetadata = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log('🧪 Testing metadata collection...');

      // Test basic metadata
      const basic = userMetadataService.getBasicMetadata();
      console.log('✅ Basic metadata:', basic);

      // Test geolocation
      console.log('🌍 Testing geolocation API...');
      const geo = await userMetadataService.getGeoLocation();
      console.log('✅ Geolocation:', geo);

      // Get complete metadata
      const complete = await userMetadataService.getCompleteMetadata();
      console.log('✅ Complete metadata:', complete);

      setMetadata(complete);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('❌ Error:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 bg-white border-2 border-primary rounded-lg p-4 shadow-lg max-w-md z-50">
      <h3 className="font-bold text-lg mb-2">🧪 Metadata Debug</h3>

      <Button
        onClick={testMetadata}
        disabled={loading}
        className="w-full mb-2"
      >
        {loading ? '⏳ Testing...' : '🔍 Test Metadata Collection'}
      </Button>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded mb-2">
          <strong>Error:</strong> {error}
        </div>
      )}

      {metadata && (
        <div className="bg-gray-50 p-3 rounded text-xs font-mono max-h-64 overflow-y-auto">
          <div className="mb-2">
            <strong>Device:</strong> {metadata.deviceType}
          </div>
          <div className="mb-2">
            <strong>Platform:</strong> {metadata.platform}
          </div>
          <div className="mb-2">
            <strong>Screen:</strong> {metadata.screen}
          </div>
          <div className="mb-2">
            <strong>Language:</strong> {metadata.language}
          </div>
          <div className="mb-2 font-bold text-blue-600">
            <strong>IP:</strong> {metadata.ip || '❌ Not available'}
          </div>
          <div className="mb-2 font-bold text-blue-600">
            <strong>City:</strong> {metadata.city || '❌ Not available'}
          </div>
          <div className="mb-2 font-bold text-blue-600">
            <strong>Country:</strong> {metadata.country || '❌ Not available'}
          </div>
          <div className="mb-2">
            <strong>Country Code:</strong> {metadata.countryCode}
          </div>
          <div className="mb-2">
            <strong>Timezone:</strong> {metadata.timezone}
          </div>
        </div>
      )}

      <div className="text-xs text-gray-500 mt-2">
        Check browser console (F12) for detailed logs
      </div>
    </div>
  );
};

