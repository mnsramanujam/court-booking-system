import twilio from 'twilio';

export const generateOTP = (length: number = 6): string => {
  const digits = '0123456789';
  let otp = '';

  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * digits.length)];
  }

  return otp;
};

export const sendOTP = async (mobile: string, otp: string): Promise<boolean> => {
  try {
    // Twilio configuration from environment variables
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;

    // If Twilio is not configured, fall back to console logging (development mode)
    if (!accountSid || !authToken || !fromNumber) {
      console.log(`[DEV MODE] Sending OTP ${otp} to ${mobile}`);
      console.log('Twilio not configured. Add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER to .env');
      return true;
    }

    // Initialize Twilio client
    const client = twilio(accountSid, authToken);

    // Format mobile number for Twilio (add country code if not present)
    const formattedMobile = mobile.startsWith('+') ? mobile : `+91${mobile}`;

    // Send SMS via Twilio
    const message = await client.messages.create({
      body: `Your court booking OTP is: ${otp}. Valid for 10 minutes.`,
      from: fromNumber,
      to: formattedMobile
    });

    console.log(`OTP sent successfully to ${mobile}. Message SID: ${message.sid}`);
    return true;
  } catch (error) {
    console.error('Error sending OTP:', error);
    // In development, don't fail the request if SMS fails
    if (process.env.NODE_ENV === 'development') {
      console.log(`[FALLBACK] OTP for ${mobile}: ${otp}`);
      return true;
    }
    throw new Error('Failed to send OTP. Please try again.');
  }
};
