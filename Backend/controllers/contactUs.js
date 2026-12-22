import transporter from "../config/nodemailer.js";

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const stripHeaderBreaks = (value) =>
  String(value ?? "").replace(/[\r\n]+/g, " ").trim();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const contactUS = async (req, res) => {
  const { name, email, purpose, message } = req.body;

  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    return res
      .status(400)
      .json({ success: false, message: "Please fill out all required fields." });
  }

  const cleanEmail = email.trim();
  if (!EMAIL_REGEX.test(cleanEmail)) {
    return res
      .status(400)
      .json({ success: false, message: "Please enter a valid email address." });
  }

  const safeHeaderName = stripHeaderBreaks(name).slice(0, 100);
  const safePurpose = stripHeaderBreaks(purpose || "General Inquiry").slice(0, 120);
  const safeMessage = message.trim().slice(0, 4000);

  try {
    const mailOptions = {
      from: `"${safeHeaderName}" <${process.env.SENDER_EMAIL}>`,
      to: process.env.RECEIVING_EMAIL,
      replyTo: cleanEmail,
      subject: `New Contact Form Submission - ${safePurpose}`,
      html: `
        <h2>New Message from Website Contact Form</h2>
        <p><strong>Name:</strong> ${escapeHtml(safeHeaderName)}</p>
        <p><strong>Email:</strong> ${escapeHtml(cleanEmail)}</p>
        <p><strong>Purpose:</strong> ${escapeHtml(safePurpose)}</p>
        <hr>
        <h3>Message:</h3>
        <p>${escapeHtml(safeMessage).replace(/\n/g, "<br>")}</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    return res
      .status(200)
      .json({ success: true, message: "Email sent successfully!" });
  } catch (error) {
    console.error("Error sending contact form email:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to send email. Please try again later.",
    });
  }
};
