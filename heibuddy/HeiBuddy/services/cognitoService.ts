import { awsConfig, validateConfig } from '../config/aws-cognito';

// Use dynamic imports to avoid bundle-time errors
// This allows the app to work even if aws-amplify isn't properly loaded by Metro
let Amplify: any = null;
let signUp: any = null;
let confirmSignUp: any = null;
let signIn: any = null;
let resendSignUpCode: any = null;
let amplifySignOut: any = null;
let amplifyGetCurrentUser: any = null;

// Function to load Amplify modules dynamically
const loadAmplifyModules = (): boolean => {
  // If already loaded, return true
  if (signUp && confirmSignUp && signIn && Amplify) {
    return true;
  }

  try {
    // Use require() which works in React Native/Expo
    const amplifyModule = require('aws-amplify');
    const authModule = require('aws-amplify/auth');
    
    if (amplifyModule && amplifyModule.Amplify) {
      Amplify = amplifyModule.Amplify;
    }
    
    if (authModule) {
      signUp = authModule.signUp;
      confirmSignUp = authModule.confirmSignUp;
      signIn = authModule.signIn;
      resendSignUpCode = authModule.resendSignUpCode;
      amplifySignOut = authModule.signOut;
      amplifyGetCurrentUser = authModule.getCurrentUser;
    }
    
    // Verify we got the essential functions
    if (Amplify && signUp && confirmSignUp && signIn) {
      console.log('✅ AWS Amplify modules loaded successfully');
      return true;
    } else {
      console.warn('⚠️ AWS Amplify modules loaded but some functions are missing');
      console.warn('Amplify:', !!Amplify, 'signUp:', !!signUp, 'confirmSignUp:', !!confirmSignUp, 'signIn:', !!signIn);
      return false;
    }
  } catch (error: any) {
    console.error('❌ Failed to load AWS Amplify:', error.message || error);
    return false;
  }
};

// Check if functions are available at runtime
const checkAmplifyAvailable = (): boolean => {
  // Try to load if not already loaded
  if (!signUp || !confirmSignUp || !signIn || !Amplify) {
    return loadAmplifyModules();
  }
  return true;
};

/**
 * Initialize AWS Amplify with Cognito configuration
 */
export const initializeCognito = () => {
  if (!checkAmplifyAvailable()) {
    console.warn('AWS Amplify not available. Cognito features will not work.');
    console.warn('signUp:', typeof signUp, 'confirmSignUp:', typeof confirmSignUp, 'signIn:', typeof signIn, 'Amplify:', typeof Amplify);
    return;
  }
  
  try {
    validateConfig();
    
    // Configure Amplify with Cognito settings (v6 API)
    Amplify.configure({
      Auth: {
        Cognito: {
          userPoolId: awsConfig.userPoolId,
          userPoolClientId: awsConfig.clientId,
          region: awsConfig.region,
        },
      },
    });
    console.log('AWS Cognito initialized successfully');
  } catch (error) {
    console.error('Error initializing Cognito:', error);
    // Don't throw - allow app to continue
  }
};

/**
 * Send OTP to phone number using AWS Cognito
 * @param phoneNumber - Phone number with country code (e.g., +1234567890)
 * @returns Promise with the confirmation code delivery details
 */
export const sendOTP = async (phoneNumber: string): Promise<any> => {
  console.log('🔵 ===== sendOTP CALLED =====');
  console.log('📱 Input phoneNumber:', phoneNumber);
  console.log('📱 Input type:', typeof phoneNumber);
  console.log('📱 Input length:', phoneNumber?.length);
  
  if (!checkAmplifyAvailable() || !signUp) {
    console.error('❌ Amplify check failed. signUp:', typeof signUp, 'Amplify:', typeof Amplify);
    throw new Error('AWS Amplify is not properly installed. Please ensure aws-amplify and @aws-amplify/react-native are installed, then restart your Expo development server with: npm start -- --clear');
  }
  
  console.log('✅ Amplify is available');
  
  try {
    // Format phone number (remove spaces, ensure it starts with +)
    const formattedPhone = phoneNumber.trim().replace(/\s/g, '');
    console.log('📱 Formatted phone (after trim/replace):', formattedPhone);
    console.log('📏 Formatted phone length:', formattedPhone.length);
    
    if (!formattedPhone.startsWith('+')) {
      console.error('❌ Phone number does not start with +');
      throw new Error('Phone number must include country code (e.g., +1234567890)');
    }
    
    console.log('✅ Phone number starts with +');

    // AWS Cognito User Pool requires email as username, so create email-like username from phone
    const phoneDigitsOnly = formattedPhone.replace(/\+/g, '').replace(/\D/g, '');
    const username = `${phoneDigitsOnly}@phone.local`;
    console.log('👤 Generated username:', username);
    console.log('🔢 Phone digits only:', phoneDigitsOnly);
    console.log('📏 Phone digits length:', phoneDigitsOnly.length);

    // Only send attributes the App Client is allowed to write (writable in Cognito App Client settings).
    // Sending birthdate/gender caused NotAuthorizedException: "A client attempted to write unauthorized attribute"
    const userAttributes: any = {
      phone_number: formattedPhone, // Required for SMS OTP; must be in client's writable list
    };

    console.log('📋 User attributes being sent:', JSON.stringify(userAttributes, null, 2));
    console.log('🚀 Calling AWS Cognito signUp...');
    console.log('   Username:', username);
    console.log('   Phone:', formattedPhone);

    // Sign up the user using v6 API - AWS Cognito will send OTP via SMS
    // Include all required attributes as per User Pool schema
    const response = await signUp({
      username: username, // Use email-like username (required by User Pool)
      password: 'TempPassword123!', // Temporary password, will be changed after OTP verification
      options: {
        userAttributes: userAttributes,
        autoSignIn: {
          enabled: true,
        },
      },
    });
    
    console.log('✅ AWS Cognito signUp successful!');
    console.log('📦 Response:', JSON.stringify(response, null, 2));

    return {
      success: true,
      userId: response.userId,
      nextStep: response.nextStep,
    };
  } catch (error: any) {
    console.error('❌ ===== ERROR IN sendOTP =====');
    console.error('❌ Error type:', typeof error);
    console.error('❌ Error name:', error?.name);
    console.error('❌ Error code:', error?.code);
    console.error('❌ Error message:', error?.message);
    console.error('❌ Full error object:', JSON.stringify(error, null, 2));
    console.error('❌ Error stack:', error?.stack);
    
    // If user already exists, try to resend confirmation code
    if (error.name === 'UsernameExistsException' || error.code === 'UsernameExistsException') {
      console.log('🔄 User exists, attempting to resend code...');
      // Use the same username format (email-like) for resend
      const phoneDigitsOnly = formattedPhone.replace(/\+/g, '').replace(/\D/g, '');
      const usernameForResend = `${phoneDigitsOnly}@phone.local`;
      console.log('🔄 Resend username:', usernameForResend);
      try {
        const resendResponse = await resendSignUpCode({ username: usernameForResend });
        console.log('✅ Resend code successful');
        console.log('📦 Resend response:', JSON.stringify(resendResponse, null, 2));
        console.log('📦 Resend response type:', typeof resendResponse);
        console.log('📦 Resend response keys:', resendResponse ? Object.keys(resendResponse) : 'null');
        
        // Handle different response structures
        return {
          success: true,
          nextStep: resendResponse?.nextStep || resendResponse || null,
        };
      } catch (resendError: any) {
        console.error('❌ Resend failed:', resendError);
        console.error('❌ Resend error details:', JSON.stringify(resendError, null, 2));
        // If resend fails, the user might already be confirmed
        // Try to sign in - if it requires MFA, that's handled in verifyOTP
        throw new Error(
          resendError.message || 'User already exists. Please sign in or use the OTP verification.'
        );
      }
    }
    
    // Handle other errors
    if (error.name === 'InvalidParameterException' || error.code === 'InvalidParameterException') {
      console.error('❌ InvalidParameterException - This is the error causing "Invalid phone number format"');
      console.error('❌ The actual error from AWS:', error.message);
      // Show the actual AWS error message instead of generic one
      throw new Error(error.message || 'Invalid phone number format. Please check and try again.');
    }
    
    console.error('❌ Throwing error with message:', error.message);
    throw new Error(error.message || 'Failed to send OTP. Please try again.');
  }
};

/**
 * Verify OTP code
 * @param phoneNumber - Phone number with country code
 * @param code - OTP code entered by user
 * @returns Promise with authentication result
 */
export const verifyOTP = async (phoneNumber: string, code: string): Promise<any> => {
  if (!checkAmplifyAvailable() || !confirmSignUp || !signIn) {
    throw new Error('AWS Amplify is not properly installed. Please ensure aws-amplify and @aws-amplify/react-native are installed, then restart your Expo development server with: npm start -- --clear');
  }
  
  try {
    const formattedPhone = phoneNumber.trim().replace(/\s/g, '');
    
    // Generate username from phone number (same format as signUp)
    const phoneDigitsOnly = formattedPhone.replace(/\+/g, '').replace(/\D/g, '');
    const username = `${phoneDigitsOnly}@phone.local`;
    
    // Try to confirm sign up first (v6 API)
    try {
      const confirmResponse = await confirmSignUp({
        username: username, // Use email-like username
        confirmationCode: code,
      });
      
      // After confirmation, sign in the user
      const signInResponse = await signIn({
        username: username, // Use email-like username
        password: 'TempPassword123!',
      });
      
      return {
        success: true,
        isSignUpComplete: confirmResponse.isSignUpComplete,
        nextStep: signInResponse.nextStep,
        isSignedIn: signInResponse.isSignedIn,
      };
    } catch (confirmError: any) {
      // If confirm sign up fails, user might already be confirmed
      // Try to sign in - if it requires MFA/challenge, handle it
      if (confirmError.name === 'NotAuthorizedException' || confirmError.code === 'NotAuthorizedException') {
        try {
          // User might already be confirmed, try signing in
          const signInResponse = await signIn({
            username: username, // Use email-like username
            password: 'TempPassword123!',
          });
          
          // Check if sign in requires additional steps (like MFA)
          if (signInResponse.nextStep && signInResponse.nextStep.signInStep === 'CONFIRM_SIGN_IN_WITH_SMS_CODE') {
            // This means we need to confirm with SMS code
            // In v6, we would use confirmSignIn, but for now, if user is already signed in, return success
            if (signInResponse.isSignedIn) {
              return {
                success: true,
                isSignedIn: true,
              };
            }
          }
          
          return {
            success: true,
            isSignedIn: signInResponse.isSignedIn,
            nextStep: signInResponse.nextStep,
          };
        } catch (signInError: any) {
          throw new Error(signInError.message || 'Invalid OTP code. Please try again.');
        }
      }
      
      // Handle code mismatch
      if (confirmError.name === 'CodeMismatchException' || confirmError.code === 'CodeMismatchException') {
        throw new Error('Invalid OTP code. Please check and try again.');
      }
      
      throw new Error(confirmError.message || 'Invalid OTP code. Please try again.');
    }
  } catch (error: any) {
    throw new Error(error.message || 'Failed to verify OTP. Please try again.');
  }
};

/**
 * Resend OTP code
 * @param phoneNumber - Phone number with country code
 * @returns Promise with code delivery details
 */
export const resendOTP = async (phoneNumber: string): Promise<any> => {
  if (!checkAmplifyAvailable() || !resendSignUpCode) {
    throw new Error('AWS Amplify is not properly installed. Please ensure aws-amplify and @aws-amplify/react-native are installed, then restart your Expo development server with: npm start -- --clear');
  }
  
  try {
    const formattedPhone = phoneNumber.trim().replace(/\s/g, '');
    
    // Generate username from phone number (same format as signUp)
    const phoneDigitsOnly = formattedPhone.replace(/\+/g, '').replace(/\D/g, '');
    const username = `${phoneDigitsOnly}@phone.local`;
    
    // Use v6 API to resend sign up code
    const response = await resendSignUpCode({ username: username });
    
    return {
      success: true,
      nextStep: response.nextStep,
    };
  } catch (error: any) {
    throw new Error(
      error.message || 'Failed to resend OTP. Please try again.'
    );
  }
};

/**
 * Sign out current user
 */
export const signOut = async (): Promise<void> => {
  if (!checkAmplifyAvailable() || !amplifySignOut) {
    throw new Error('AWS Amplify is not properly installed. Please ensure aws-amplify and @aws-amplify/react-native are installed, then restart your Expo development server with: npm start -- --clear');
  }
  
  try {
    await amplifySignOut();
  } catch (error: any) {
    console.error('Error signing out:', error);
    throw new Error(error.message || 'Failed to sign out.');
  }
};

/**
 * Get current authenticated user
 */
export const getCurrentUser = async () => {
  if (!checkAmplifyAvailable()) {
    return null;
  }
  
  try {
    const user = await amplifyGetCurrentUser();
    return user;
  } catch (error) {
    return null;
  }
};
