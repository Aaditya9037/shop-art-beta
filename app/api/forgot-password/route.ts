import { NextResponse } from 'next/server';
import { query } from '../../../lib/db';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  const { identifier } = await request.json();
  console.log('Received identifier for OTP request:', identifier);

  if (!identifier) {
    return NextResponse.json({ message: 'Please provide an email address.' }, { status: 400 });
  }

  try {
    const result = await query('SELECT * FROM users WHERE email = $1', [identifier]);
    console.log('Database query result for identifier:', result.rows);

    if (result.rows.length > 0) {
      const user = result.rows[0];
      const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // OTP valid for 10 minutes

      // Save OTP and expiry to the database
      await query('UPDATE users SET otp = $1, otp_expiry = $2 WHERE id = $3', [otp, otpExpiry, user.id]);

      // Send OTP via email using Resend
      try {
        await resend.emails.send({
          from: 'onboarding@resend.dev', // Replace with your verified domain or use 'onboarding@resend.dev' for testing
          to: user.email,
          subject: 'Password Reset OTP',
          html: `<p>Your OTP for password reset is: <strong>${otp}</strong>. It is valid for 10 minutes.</p>`,
        });
      } catch (emailError) {
        console.error('RESEND EMAIL SEND ERROR:', emailError);
        // Optionally, you could return a different status or message here if email sending is critical
      }

      return NextResponse.json({ message: 'If an account with that email exists, an OTP has been sent to your email.' }, { status: 200 });
    } else {
      // We send the same message whether the user is found or not to prevent email enumeration attacks.
      return NextResponse.json({ message: 'If an account with that email exists, an OTP has been sent to your email.' }, { status: 200 });
    }
  } catch (err) {
    console.error('FORGOT PASSWORD ERROR:', err);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
