const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { sendOTPEmail } = require('../services/emailService');

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

exports.login = async (req, res) => {
    try {
        const { email } = req.body; // ONLY EMAIL REQUIRED HERE

        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }

        const user = await User.findOne({ email }).select('+password');
        if (!user || !user.isActive) {
            return res.status(401).json({ message: 'User not found or account disabled' });
        }

        const otp = generateOTP();
        user.otp = otp;
        user.otpExpires = Date.now() + 10 * 60 * 1000;
        await user.save();

        if (user.role === 'admin') {
            const tempPassword = generateOTP();
            user.tempPassword = tempPassword;
            user.tempPasswordExpires = Date.now() + 10 * 60 * 1000;
            await user.save();

            const { sendAdminLoginEmail } = require('../services/emailService');
            // Remove await to respond faster
            sendAdminLoginEmail(user.email, tempPassword, otp);
            res.json({ message: 'Dynamic Password and OTP sent to admin email', role: 'admin' });
        } else {
            // For regular users, we reveal the fixed password in the email as requested
            const rawPasswords = {
                'dspcharbhuja@gmail.com': 'deepak@232345',
                'manjulasoni445@gmail.com': 'manjula@234545',
                'sonigarvish@gmail.com': 'garvish@122334',
                'beinpast@gmail.com': 'khush123445'
            };
            const passwordToSend = rawPasswords[email] || "Check your records";

            // Remove await to respond faster
            sendOTPEmail(user.email, otp, passwordToSend);
            res.json({ message: 'OTP and Password sent to your email', role: 'user' });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.verifyOTP = async (req, res) => {
    try {
        const { email, otp, password, tempPassword } = req.body;

        const user = await User.findOne({ email })
            .select('+password +otp +otpExpires +tempPassword +tempPasswordExpires');

        if (!user) {
            return res.status(400).json({ message: 'User not found' });
        }

        // Check OTP expiration
        if (!user.otp || user.otpExpires < Date.now() || user.otp !== otp) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        // Additional check for Admin vs User
        if (user.role === 'admin') {
            if (!tempPassword || user.tempPassword !== tempPassword || user.tempPasswordExpires < Date.now()) {
                return res.status(400).json({ message: 'Invalid or expired dynamic password' });
            }
            user.tempPassword = undefined;
            user.tempPasswordExpires = undefined;
        } else {
            // Regular user must provide the password sent to them
            if (!password) {
                return res.status(400).json({ message: 'Password is required' });
            }
            const isMatch = await user.comparePassword(password, user.password);
            if (!isMatch) {
                return res.status(401).json({ message: 'Incorrect password' });
            }
        }

        user.otp = undefined;
        user.otpExpires = undefined;
        await user.save();

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: user._id,
                email: user.email,
                displayName: user.displayName,
                role: user.role
            }
        });
    } catch (error) {
        console.error('OTP verification error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
