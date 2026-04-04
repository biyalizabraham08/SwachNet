import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import nodemailer from 'nodemailer'

const mailPlugin = () => ({
  name: 'mail-plugin',
  configureServer(server) {
    server.middlewares.use('/api/send-dispatch-email', async (req, res) => {
      if (req.method !== 'POST') {
        res.statusCode = 405;
        return res.end('Method Not Allowed');
      }

      console.log("[SWACHHNET API] Dispatch Mail Triggered!");

      const handleBody = async (bodyString) => {
        try {
          const data = JSON.parse(bodyString);
          console.log(`[SWACHHNET API] Prepping Route for: ${data.area}`);
          
          const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
              user: 'krithikaarajkumaar@gmail.com',
              pass: 'vues yihq lbma dfoi' // App Password provided by user
            }
          });

          // Sort bins by fill percent for the "Optimised Route"
          const sortedBins = (data.bins || []).sort((a, b) => (b.fill_percent || 0) - (a.fill_percent || 0));
          const worstBin = sortedBins[0] || { id: 'BIN_CRITICAL', location: 'Central Area', fill_percent: 100 };
          const weightEstimate = ((worstBin.fill_percent || 100) * 0.45).toFixed(1); 
          
          const htmlContent = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
              <div style="background-color: #0F172A; padding: 20px; text-align: center;">
                <img src="cid:logo" alt="SwachhNet Logo" style="height: 48px; width: auto; margin-bottom: 10px;" />
                <h1 style="color: white; margin: 0; font-size: 24px; letter-spacing: 1px;">SWACHHNET <span style="color: #14b8a6;">DISPATCH</span></h1>
                <p style="color: #94A3B8; margin-top: 5px; font-size: 12px;">SMART & CLEAN SOLUTION</p>
              </div>
              <div style="padding: 30px; background-color: #F8FAFC;">
                <h2 style="color: #0F172A; margin-top: 0;">Urgent Dispatch Required🚨</h2>
                <p style="color: #475569; font-size: 16px;">Dear Sanitary Worker,</p>
                <p style="color: #475569; font-size: 16px;">Please deploy immediately to <strong>${data.area}</strong>. Critical bin levels have been detected.</p>
                
                <div style="background-color: white; border-left: 4px solid #ef4444; padding: 15px; margin: 25px 0; border-radius: 0 8px 8px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                  <h3 style="margin-top: 0; color: #ef4444; font-size: 14px; text-transform: uppercase;">Primary Target Data</h3>
                  <table style="width: 100%; border-collapse: collapse;">
                    <tr><td style="padding: 8px 0; color: #64748b; width: 120px;">Location:</td><td style="font-weight: bold; color: #0F172A;">${worstBin.location || 'Central ' + data.area}</td></tr>
                    <tr><td style="padding: 8px 0; color: #64748b;">Bin ID:</td><td style="font-weight: bold; color: #0F172A;">${worstBin.id || worstBin.bin_id || 'BIN_CRITICAL'}</td></tr>
                    <tr><td style="padding: 8px 0; color: #64748b;">Fill Level:</td><td style="font-weight: bold; color: #ef4444;">${worstBin.fill_percent}% Full</td></tr>
                    <tr><td style="padding: 8px 0; color: #64748b;">Est. Weight:</td><td style="font-weight: bold; color: #0F172A;">~${weightEstimate} kg</td></tr>
                    <tr><td style="padding: 8px 0; color: #64748b;">Alert Time:</td><td style="font-weight: bold; color: #0F172A;">${new Date().toLocaleTimeString()}</td></tr>
                  </table>
                </div>

                <div style="margin-top: 30px;">
                  <h3 style="color: #0F172A; font-size: 16px;">Optimised Routing Sequence:</h3>
                  <ol style="color: #475569; padding-left: 20px;">
                    ${sortedBins.length > 0 ? sortedBins.map((b, i) => `
                      <li style="margin-bottom: 8px; ${i===0 ? 'font-weight: bold; color: #ef4444;' : ''}">
                        ${b.location || b.id} <span style="background-color: #e2e8f0; padding: 2px 6px; border-radius: 4px; font-size: 12px; margin-left: 5px;">${b.fill_percent}%</span>
                      </li>
                    `).join('') : '<li>Route dynamically assigned via App. Proceed to Area Center.</li>'}
                  </ol>
                </div>

                <a href="https://swachhnet.app/worker" style="display: inline-block; background-color: #14b8a6; color: white; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; margin-top: 20px;">Open Worker App</a>
              </div>
              <div style="background-color: #1E293B; padding: 15px; text-align: center;">
                <p style="color: #64748b; font-size: 10px; text-transform: uppercase;">Automated System Message from SwachhNet Command Center</p>
              </div>
            </div>
          `;
          
          console.log("[SWACHHNET API] Transmitting payload via Nodemailer...");
          await transporter.sendMail({
            from: '"SwachhNet Admin" <krithikaarajkumaar@gmail.com>',
            to: 'kiruthigaamlmxd@gmail.com',
            subject: `🚨 Priority Dispatch Alert: ${data.area} Area`,
            html: htmlContent,
            attachments: [{
              filename: 'favicon.png',
              path: './public/favicon.png',
              cid: 'logo'
            }]
          });
          
          console.log("[SWACHHNET API] Dispatch email verified and sent successfully!");
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: true }));
        } catch (e) {
          console.error("[SWACHHNET API] Mail error CRASH:", e);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: e.message || String(e) }));
        }
      };

      if (req.body) {
        handleBody(typeof req.body === 'string' ? req.body : JSON.stringify(req.body));
      } else {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => handleBody(body));
      }
    });
  }
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), mailPlugin()],
    define: {
      'process.env.VITE_FIREBASE_API_KEY': JSON.stringify(env.VITE_FIREBASE_API_KEY),
      'process.env.VITE_FIREBASE_PROJECT_ID': JSON.stringify(env.VITE_FIREBASE_PROJECT_ID),
      'process.env.VITE_FIREBASE_AUTH_DOMAIN': JSON.stringify(env.VITE_FIREBASE_AUTH_DOMAIN),
      'process.env.VITE_FIREBASE_STORAGE_BUCKET': JSON.stringify(env.VITE_FIREBASE_STORAGE_BUCKET),
      'process.env.VITE_FIREBASE_MESSAGING_SENDER_ID': JSON.stringify(env.VITE_FIREBASE_MESSAGING_SENDER_ID),
      'process.env.VITE_FIREBASE_APP_ID': JSON.stringify(env.VITE_FIREBASE_APP_ID),
      // Sensor RTDB project
      'process.env.VITE_SENSOR_RTDB_API_KEY': JSON.stringify(env.VITE_SENSOR_RTDB_API_KEY),
      'process.env.VITE_SENSOR_RTDB_AUTH_DOMAIN': JSON.stringify(env.VITE_SENSOR_RTDB_AUTH_DOMAIN),
      'process.env.VITE_SENSOR_RTDB_DATABASE_URL': JSON.stringify(env.VITE_SENSOR_RTDB_DATABASE_URL),
      'process.env.VITE_SENSOR_RTDB_PROJECT_ID': JSON.stringify(env.VITE_SENSOR_RTDB_PROJECT_ID),
      'process.env.VITE_SENSOR_RTDB_APP_ID': JSON.stringify(env.VITE_SENSOR_RTDB_APP_ID),
    },
    server: {
      port: 5174,
      strictPort: true,
    }
  }
})
