const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail', // Or use specific host/port
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendOTPEmail = async (email, otp, password) => {
    // Proactively log to console for easy access if email fails or for development
    console.log(`\x1b[36m%s\x1b[0m`, `-----------------------------------------`);
    console.log(`\x1b[36m%s\x1b[0m`, `🔑 LOGIN FOR: ${email}`);
    console.log(`\x1b[33m%s\x1b[0m`, `👉 PASSWORD: ${password}`);
    console.log(`\x1b[32m%s\x1b[0m`, `👉 OTP:      ${otp}`);
    console.log(`\x1b[36m%s\x1b[0m`, `-----------------------------------------`);

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        return true;
    }

    const mailOptions = {
        from: `"GhrWala Chat" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: '🔒 Your GhrWala Chat Login Credentials',
        html: `
        <div style="font-family: 'Inter', system-ui, -apple-system, sans-serif; max-width: 500px; margin: auto; padding: 40px; border: 1px solid #e2e8f0; border-radius: 20px; color: #1a202c; background: linear-gradient(to bottom, #ffffff, #f8fafc);">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #22c55e; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -1px;">GhrWala Chat</h1>
                <p style="color: #64748b; font-size: 14px;">Secure Private Chat Access</p>
            </div>
            
            <div style="background: #ffffff; padding: 25px; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); border: 1px solid #f1f5f9;">
                <p style="margin-top: 0; color: #475569; font-size: 15px; line-height: 1.6;">Hello,</p>
                <p style="color: #475569; font-size: 15px; line-height: 1.6;">Use the following credentials to securely log into your account. Do not share these with anyone.</p>
                
                <div style="margin: 30px 0; padding: 20px; background: #f0fdf4; border-radius: 12px; border: 1px dashed #bbf7d0;">
                    <div style="margin-bottom: 15px;">
                        <span style="display: block; font-size: 11px; font-weight: 700; color: #166534; text-transform: uppercase; letter-spacing: 1px;">Step 1: Your Password</span>
                        <span style="display: block; font-size: 22px; font-family: monospace; font-weight: 800; color: #14532d; margin-top: 4px;">${password}</span>
                    </div>
                    <div>
                        <span style="display: block; font-size: 11px; font-weight: 700; color: #166534; text-transform: uppercase; letter-spacing: 1px;">Step 2: Security OTP Code</span>
                        <span style="display: block; font-size: 32px; font-weight: 900; color: #15803d; letter-spacing: 4px; margin-top: 5px;">${otp}</span>
                    </div>
                </div>
                
                <p style="font-size: 12px; color: #94a3b8; text-align: center; margin-bottom: 0;">This OTP will expire in <strong style="color: #64748b;">10 minutes</strong>.</p>
            </div>
            
            <div style="text-align: center; margin-top: 30px; border-top: 1px solid #f1f5f9; padding-top: 20px;">
                <p style="font-size: 11px; color: #cbd5e1; margin: 0;">If you didn't request this, please ignore this email.</p>
                <p style="font-size: 11px; color: #cbd5e1; margin: 5px 0 0;">&copy; 2026 GhrWala Private Network</p>
            </div>
        </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Error sending email:', error);
        return false;
    }
};

const sendAdminLoginEmail = async (email, tempPassword, otp) => {
    // Proactively log to console
    console.log(`\x1b[35m%s\x1b[0m`, `-----------------------------------------`);
    console.log(`\x1b[35m%s\x1b[0m`, `🛡️ ADMIN LOGIN FOR: ${email}`);
    console.log(`\x1b[33m%s\x1b[0m`, `👉 TEMP PASSWORD: ${tempPassword}`);
    console.log(`\x1b[32m%s\x1b[0m`, `👉 OTP:          ${otp}`);
    console.log(`\x1b[35m%s\x1b[0m`, `-----------------------------------------`);

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        return true;
    }

    const mailOptions = {
        from: `"GhrWala Chat Admin" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: '🔐 Admin Login Credentials - GhrWala Chat',
        html: `
        <div style="font-family: 'Inter', system-ui, -apple-system, sans-serif; max-width: 500px; margin: auto; padding: 40px; border: 1px solid #e2e8f0; border-radius: 20px; color: #1a202c; background: linear-gradient(to bottom, #ffffff, #fef2f2);">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #ef4444; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -1px;">Admin Access</h1>
                <p style="color: #64748b; font-size: 14px;">GhrWala Private Network</p>
            </div>
            
            <div style="background: #ffffff; padding: 25px; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); border: 1px solid #f1f5f9;">
                <p style="margin-top: 0; color: #475569; font-size: 15px; line-height: 1.6;"><strong>Sensitive Access Alert:</strong></p>
                <p style="color: #475569; font-size: 15px; line-height: 1.6;">You are logging in with elevated privileges. These credentials expire in 10 minutes.</p>
                
                <div style="margin: 30px 0; padding: 20px; background: #fff1f2; border-radius: 12px; border: 1px dashed #fecdd3;">
                    <div style="margin-bottom: 15px;">
                        <span style="display: block; font-size: 11px; font-weight: 700; color: #9f1239; text-transform: uppercase; letter-spacing: 1px;">Admin Temp Password</span>
                        <span style="display: block; font-size: 22px; font-family: monospace; font-weight: 800; color: #881337; margin-top: 4px;">${tempPassword}</span>
                    </div>
                    <div>
                        <span style="display: block; font-size: 11px; font-weight: 700; color: #9f1239; text-transform: uppercase; letter-spacing: 1px;">Security OTP</span>
                        <span style="display: block; font-size: 32px; font-weight: 900; color: #9f1239; letter-spacing: 4px; margin-top: 5px;">${otp}</span>
                    </div>
                </div>
            </div>
            
            <div style="text-align: center; margin-top: 30px;">
                <p style="font-size: 11px; color: #94a3b8; margin: 0;">&copy; 2026 GhrWala Private Network</p>
            </div>
        </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Error sending admin email:', error);
        return false;
    }
};

module.exports = { sendOTPEmail, sendAdminLoginEmail };
