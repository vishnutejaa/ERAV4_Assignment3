// Backend server for Article Summarizer Chrome Extension
// Handles SMTP email sending

const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Gmail SMTP configuration
const smtpConfig = {
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
        user: 'vischayn@gmail.com',
        pass: 'arpa saqk kuje myli' // Gmail App Password
    }
};

// Create nodemailer transporter
const transporter = nodemailer.createTransport(smtpConfig);

// Verify SMTP connection
transporter.verify((error, success) => {
    if (error) {
        console.error('SMTP connection error:', error);
    } else {
        console.log('SMTP server is ready to send emails');
    }
});

// Email sending endpoint
app.post('/send-email', async (req, res) => {
    try {
        const { to, subject, content } = req.body;

        // Validate required fields
        if (!to || !subject || !content) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: to, subject, content'
            });
        }

        // Email options
        const mailOptions = {
            from: smtpConfig.auth.user,
            to: to,
            subject: subject,
            text: content,
            html: content.replace(/\n/g, '<br>') // Convert newlines to HTML breaks
        };

        // Send email
        const info = await transporter.sendMail(mailOptions);
        
        console.log('Email sent successfully:', info.messageId);
        
        res.json({
            success: true,
            messageId: info.messageId,
            message: 'Email sent successfully'
        });

    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'Email server is running',
        timestamp: new Date().toISOString()
    });
});

// Serve static files (for testing)
app.use(express.static(path.join(__dirname, 'public')));

// Start server
app.listen(PORT, () => {
    console.log(`Email server running on http://localhost:${PORT}`);
    console.log('Endpoints:');
    console.log(`  POST /send-email - Send email`);
    console.log(`  GET  /health - Health check`);
});

module.exports = app;
