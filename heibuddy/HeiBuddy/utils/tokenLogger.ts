/**
 * Token Logger Utility
 * Logs authentication token for API testing
 */

import { fetchAuthSession } from 'aws-amplify/auth';

export async function logAuthToken() {
  try {
    const session = await fetchAuthSession();
    const token = session.tokens?.idToken?.toString();

    if (token) {
      console.log('==========================================');
      console.log('JWT TOKEN FOR API TESTING:');
      console.log('==========================================');
      console.log(token);
      console.log('==========================================');
      console.log('\nUse this token to test the API:');
      console.log(`curl -X GET "http://localhost:3002/api/v1/orders" \\`);
      console.log(`  -H "Authorization: Bearer ${token.substring(0, 50)}..."`);
      console.log('==========================================');

      return token;
    } else {
      console.log('No token available. Please log in first.');
      return null;
    }
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
}

export async function getAuthToken(): Promise<string | null> {
  try {
    const session = await fetchAuthSession();
    return session.tokens?.idToken?.toString() || null;
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
}
