const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    family: 4,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendPasswordResetEmail = async (email, token) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

  await transporter.sendMail({
    from: `"Task Manager" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Recover your password - Task Manager',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
        <h2 style="color: #3b82f6;">Recover your password</h2>
        <p>Hello, we received a request to reset your password..</p>
        <p>Click the button to continue. The link expires in <strong>1 hour</strong>.</p>
        <a href="${resetUrl}"
          style="display:inline-block; padding: 12px 24px; background: linear-gradient(to right, #3b82f6, #06b6d4);
                 color: white; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 16px 0;">
          Restablecer contraseña
        </a>
        <p style="color: #64748b; font-size: 13px;">If you did not request this, please ignore this email.</p>
        <p style="color: #64748b; font-size: 13px;">Or copy this link: <a href="${resetUrl}">${resetUrl}</a></p>
      </div>
    `,
  });
};

module.exports = { sendPasswordResetEmail };