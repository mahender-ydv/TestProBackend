const transporter = require("./transporter");

const sendOtpMail = async (email, otp) => {
  const mailOptions = {
    from: process.env.MAIL_USER,
    to: email,
    subject: "Verify Your Account - OTP",
    html: `<h2>Your OTP is: <b>${otp}</b></h2>`,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = sendOtpMail;
