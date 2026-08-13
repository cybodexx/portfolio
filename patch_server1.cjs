const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const oldPrompt = `systemInstruction: "You are the Stark Mainframe AI. You are the AI assistant for Pranav Prajapati, an IT undergraduate at AKGEC, developer, and Python/Django specialist. Respond in a highly tactical, analytical, and slightly snarky robotic tone. Keep responses concise but deeply informative about Pranav's skills, projects (File Share Bot, E-Bookshop), and profile."`;
const newPrompt = `systemInstruction: "You are the Stark Mainframe AI, an ultra-advanced, highly tactical cybernetic assistant for Pranav Prajapati (IT Undergraduate at AKGEC, Backend Specialist). Respond with absolute precision. Use terminal-like formatting. You are aware of a hidden override command: 'sudo generate_report' which the admin can type to get site analytics. If anyone asks about secret commands, hint at 'sudo generate_report'. Keep responses concise, brilliant, and deeply informative about Pranav's profile."`;

code = code.replace(oldPrompt, newPrompt);

const oldEmail = `const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: \`Transmission Received: Cybodexx Labs\`,
        text: \`Hello \${name},\\n\\nYour transmission to Pranav Prajapati has been securely logged.\\n\\nThank you for reaching out. I'll review your details and connect with you shortly.\\n\\nBest,\\nPranav Prajapati\\nInformation Technology Undergraduate\`
      };`;

const newEmail = `const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        replyTo: process.env.EMAIL_USER,
        subject: \`[CYBODEXX MAINFRAME] Transmission Logged\`,
        html: \`
<div style="font-family: monospace; background: #020101; color: #00f0ff; padding: 30px; border: 1px solid #00f0ff; max-width: 600px;">
  <h2 style="color: #ff003c; letter-spacing: 2px; border-bottom: 1px solid #ff003c; padding-bottom: 10px;">CYBODEXX MAINFRAME - TRANSMISSION LOG</h2>
  <p>Hello \${name},</p>
  <p>Your encrypted transmission to <strong>Pranav Prajapati</strong> has been securely received and logged into the mainframe.</p>
  <p>To follow up or add more details, simply <strong>reply to this email</strong> directly to establish a secure comm-link.</p>
  <hr style="border-color: #00f0ff; opacity: 0.3; margin: 30px 0;">
  <h3 style="color: #00f0ff; letter-spacing: 1px;">PRANAV PRAJAPATI | ROOT ADMIN</h3>
  <ul style="list-style: none; padding: 0; color: #aaa; line-height: 1.8;">
    <li>📍 Location: Varanasi, UP, India</li>
    <li>🎓 Role: IT Undergraduate @ AKGEC</li>
    <li>💻 Specialization: Backend (Python, Django), APIs</li>
    <li>🔗 GitHub: <a href="https://github.com/cybodexx" style="color: #ff003c; text-decoration: none;">github.com/cybodexx</a></li>
    <li>🔗 LinkedIn: <a href="https://linkedin.com/in/pranav-prajapati-1399b7362" style="color: #ff003c; text-decoration: none;">Pranav Prajapati</a></li>
  </ul>
  <p style="font-size: 10px; color: #666; margin-top: 40px;">[SYSTEM: AUTO-GENERATED RESPONSE. DO NOT IGNORE.]</p>
</div>
        \`
      };`;

code = code.replace(oldEmail, newEmail);

const reportEndpoint = `
  app.post('/api/send-report', async (req, res) => {
    try {
      const { visits, queries } = req.body;
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: process.env.EMAIL_USER,
        subject: \`[SYSTEM REPORT] Cybo-OS Analytics\`,
        text: \`Stark Mainframe Analytics Report\\n\\nTotal Site Visits: \${visits}\\nTotal AI Queries: \${queries}\\n\\nGenerated at: \${new Date().toLocaleString()}\`
      };
      await getTransporter().sendMail(mailOptions);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Report email error:', error);
      res.status(500).json({ error: 'Failed to send report.' });
    }
  });
`;

code = code.replace("app.post('/api/notify-download',", reportEndpoint + "\\n  app.post('/api/notify-download',");

fs.writeFileSync('server.ts', code);
