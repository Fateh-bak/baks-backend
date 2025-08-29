// passwordResetTemplate.js

function generatePasswordResetTemplate(token) {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta http-equiv="X-UA-Compatible" content="IE=edge">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Password Reset</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background-color: #f0f0f0;
                    padding: 20px;
                }

                .container {
                    max-width: 600px;
                    margin: 0 auto;
                    background-color: #ffffff;
                    padding: 40px;
                    border-radius: 8px;
                    box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
                }

                .logo {
                    text-align: center;
                    margin-bottom: 20px;
                }

                .logo img {
                    width: 100px;
                }

                .content {
                    text-align: center;
                    margin-bottom: 30px;
                }

                .content p {
                    font-size: 16px;
                    line-height: 1.5;
                    color: #333333;
                }

                .token {
                    font-size: 20px;
                    font-weight: bold;
                    margin-bottom: 20px;
                }

                .button {
                    display: inline-block;
                    background-color: #4CAF50;
                    color: white;
                    padding: 10px 20px;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                    transition: background-color 0.3s ease;
                    text-decoration: none;
                }

                .button:hover {
                    background-color: #45a049;
                }

                .footer {
                    text-align: center;
                    margin-top: 30px;
                }

                .footer p {
                    font-size: 14px;
                    color: #666666;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="logo">
                    <img src="https://example.com/logo.png" alt="Logo">
                </div>
                <div class="content">
                    <p>Hello,</p>
                    <p>You have requested to reset your password. Please use the following token:</p>
                    <a href="http://localhost:3000/update-password/${token}" class="button">Reset Password</a>

                    <p>If you did not request this, please ignore this email.</p>
                </div>
                <div class="footer">
                    <p>Thank you!</p>
                </div>
            </div>
        </body>
        </html>
    `;
}

module.exports = generatePasswordResetTemplate;
