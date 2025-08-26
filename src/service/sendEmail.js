import nodemailer from "nodemailer";

export const sendEmail = async ({ to, subject, html, attachments }) => {
    try {
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.MY_EMAIL,
                pass: process.env.PASSWORD_EMAIL,
            },
        });
        const info = await transporter.sendMail({
            from: '"AhmedMedhat" <ahmedtest12345678901@gmail.com>',
            to: to || "ahmed.yakout.sokkar@gmail.com",
            subject: subject || "Hello ✔",
            text: "Hello world?",
            html: html || "<p>Hello from Nodemailer!</p>",
            attachments: attachments || [],
        });


        console.log("Message sent:", info.messageId);
        return info.accepted.length > 0;
    } catch (err) {
        console.error("Email sending error:", err.message);
        return false;
    }
};

