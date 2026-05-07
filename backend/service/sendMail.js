const nodemailer = require("nodemailer");
const Settings = require("../models/settings");

const sendMail = async ({ email, subject, html }) => {
  try {
    const settings = await Settings.findOne();
    if (!settings || !settings.email || !settings.email.enableEmailNotification) {
      console.log("Email notifications are disabled or settings not found.");
      return false; 
    }

    const { smtpHost, smtpPort, smtpUser, smtpPassword } = settings.email;
    const { companyEmail, websiteName } = settings;

    if (!smtpHost || !smtpUser || !smtpPassword) {
      console.log("SMTP configuration is incomplete.");
      return false;
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort || 587,
      secure: Number(smtpPort) === 465, // true for 465, false for other ports
      auth: {
        user: smtpUser,
        pass: smtpPassword,
      },
    });

    const info = await transporter.sendMail({
      from: `"${websiteName}" <${companyEmail || smtpUser}>`,
      to: email,
      subject: subject,
      html: html,
    });

    return info;
  } catch (error) {
    console.error("Error sending email:", error);
    return false;
  }
};

module.exports = sendMail;
