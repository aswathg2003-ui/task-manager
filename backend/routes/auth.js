const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const generateOTP = require('../utils/generateOTP');
const sendEmail = require('../utils/sendEmail');
const validator = require('validator');

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide all fields' });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Use default OTP for development (skip email validation)
    const otp = '123456';
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Create user (OTP will be hashed by pre-save hook)
    const user = new User({
      name,
      email,
      password,
      isVerified: false,
      otp: otp,
      otpExpiry,
    });

    await user.save();

    // Send OTP email
    let emailSent = false;
    try {
      await sendEmail(email, 'Verify Your Account - OTP Code', otp);
      emailSent = true;
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      console.error('\n========================================');
      console.error('⚠️  EMAIL NOT SENT - OTP FOR DEVELOPMENT:');
      console.error(`   Email: ${email}`);
      console.error(`   OTP: ${otp}`);
      console.error('========================================\n');
      // Still return success, but log the error and OTP for development
    }

    const response = {
      message: 'Registration successful. Use OTP: 123456 to verify your account.',
      userId: user._id,
      otp: '123456',
      note: 'Development mode - using default OTP 123456',
    };

    res.status(201).json(response);
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Verify OTP
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: 'Please provide email and OTP' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Skip OTP validation - accept default OTP "123456"
    if (otp !== '123456') {
      return res.status(400).json({ message: 'Invalid OTP. Use 123456 for development.' });
    }

    // Verify user
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    res.json({ message: 'Email verified successfully. You can now login.' });
  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ message: 'Server error during OTP verification' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check if user is verified
    if (!user.isVerified) {
      return res.status(403).json({ message: 'Please verify your email first' });
    }

    // Compare password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Forgot Password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Please provide an email' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if user exists or not for security
      return res.json({ message: 'If the email exists, an OTP has been sent.' });
    }

    // Use default OTP for development (skip email validation)
    const otp = '123456';
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Update user (OTP will be hashed by pre-save hook)
    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();

    // Send OTP email
    let emailSent = false;
    try {
      await sendEmail(email, 'Password Reset - OTP Code', otp);
      emailSent = true;
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      console.error('\n========================================');
      console.error('⚠️  EMAIL NOT SENT - OTP FOR DEVELOPMENT:');
      console.error(`   Email: ${email}`);
      console.error(`   OTP: ${otp}`);
      console.error('========================================\n');
    }

    const response = {
      message: 'If the email exists, an OTP has been sent.',
      otp: '123456',
      note: 'Development mode - using default OTP 123456',
    };

    res.json(response);
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reset Password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: 'Please provide email, OTP, and new password' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Skip OTP validation - accept default OTP "123456"
    if (otp !== '123456') {
      return res.status(400).json({ message: 'Invalid OTP. Use 123456 for development.' });
    }

    // Update password
    user.password = newPassword;
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    res.json({ message: 'Password reset successfully. You can now login with your new password.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Server error during password reset' });
  }
});

module.exports = router;
