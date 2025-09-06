#!/bin/bash

# Setup script for Article Summarizer Backend Server

echo "🚀 Setting up Article Summarizer Backend Server..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm are installed"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Create public directory for testing
mkdir -p public

# Create a simple test page
cat > public/test.html << 'EOF'
<!DOCTYPE html>
<html>
<head>
    <title>Email Server Test</title>
</head>
<body>
    <h1>Article Summarizer Email Server</h1>
    <p>Server is running! 🎉</p>
    <p>Test the email endpoint:</p>
    <button onclick="testEmail()">Send Test Email</button>
    <div id="result"></div>
    
    <script>
        async function testEmail() {
            const result = document.getElementById('result');
            result.innerHTML = 'Sending test email...';
            
            try {
                const response = await fetch('/send-email', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        to: 'vischayn@gmail.com',
                        subject: 'Test Email from Article Summarizer',
                        content: 'This is a test email from the Article Summarizer backend server!'
                    })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    result.innerHTML = `✅ Email sent successfully! Message ID: ${data.messageId}`;
                } else {
                    result.innerHTML = `❌ Error: ${data.error}`;
                }
            } catch (error) {
                result.innerHTML = `❌ Error: ${error.message}`;
            }
        }
    </script>
</body>
</html>
EOF

echo "✅ Test page created at public/test.html"

echo ""
echo "🎉 Setup complete!"
echo ""
echo "To start the server:"
echo "  npm start"
echo ""
echo "To test the server:"
echo "  Open http://localhost:3000/test.html in your browser"
echo ""
echo "The Chrome extension will now be able to send real emails!"
echo ""
