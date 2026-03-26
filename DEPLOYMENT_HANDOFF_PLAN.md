# Smart Pothole System — Deployment & Handoff Plan (No dependency on your laptop)

## Goal
Run your system tomorrow even if **your laptop is unavailable**, with:
- ESP32 on any other laptop
- data sent to **your existing Firebase**
- website/dashboard remaining online and functional

---

## 1) Final architecture to use

## Data flow
ESP32 (any laptop for upload) → Firebase RTDB (`sensor_data/latest`) → Cloud-hosted backend → Live/Admin website

This means:
- Arduino upload machine can change
- Wi-Fi SSID/password can change
- your system still works because Firebase + cloud backend are constant

---

## 2) What must be deployed (once)

Your current website is not just static HTML — it depends on backend APIs and Socket.IO.
So deploy **full backend** (`server/`) to cloud.

## Recommended quick option
- **Render** (fastest for Node + env vars)

Alternative:
- Railway / VPS / Fly.io

---

## 3) Pre-deployment checklist

1. Push latest code to GitHub repo (`pothole`).
2. Ensure `server/package.json` has start script (`node index.js`).
3. Ensure cloud env vars are set exactly:

- `PORT=3000` (or platform-provided)
- `MONGO_URI=...`
- `FIREBASE_DB_URL=https://project-1b3d8-default-rtdb.asia-southeast1.firebasedatabase.app`
- `FIREBASE_SECRET=aTcYIzN9y29SQKocABqO60D25X68NiV1QQEKvUE2`
- `GOOGLE_MAPS_API_KEY=...`
- `ADMIN_EMAIL=admin@gmail.com`
- `ADMIN_PASSWORD=123456`
- `JWT_SECRET=<strong-random-secret>`
- `JWT_EXPIRES_IN=12h`

4. Update Google Maps API key restrictions to allow your deployed domain.

---

## 4) Render deployment steps

1. Create account/login at Render.
2. New → Web Service → connect GitHub repo `gpranit16/pothole`.
3. Configure:
   - Root directory: `server`
   - Build command: `npm install`
   - Start command: `npm start`
4. Add all environment variables listed above.
5. Deploy.
6. Verify endpoints:
   - `/api/live-data`
   - `/api/admin/login`
   - `/` (if serving frontend via Express root static)

If root UI not served as expected from Render root path, deploy frontend static pages separately and point API base URL to backend domain.

---

## 5) Arduino handoff plan (other laptop)

## On other laptop, install once
- Arduino IDE
- ESP32 board package
- Libraries:
  - `MPU6050`
  - `TinyGPSPlus`
  - `ArduinoJson`
  - Edge Impulse generated inferencing files

## In Arduino sketch, only these should change per person/site
- `WIFI_SSID`
- `WIFI_PASSWORD`

These should remain same for your project backend integration:
- `FIREBASE_SECRET`
- `FIREBASE_URL` (`.../sensor_data/latest.json`)

## Upload process
1. Connect ESP32.
2. Select correct board + COM port.
3. Set local Wi-Fi creds.
4. Upload sketch.
5. Open Serial Monitor and verify:
   - Wi-Fi connected
   - HTTP 200
   - Firebase OK

---

## 6) Making Wi-Fi variable (best practice)

Right now SSID/password is hardcoded.
For easier field usage, use **WiFiManager** (optional upgrade):
- device opens AP portal when no known Wi-Fi
- user enters Wi-Fi creds from phone
- no code changes needed per site

This is ideal for demos and production pilots.

---

## 7) Functional checks tomorrow (demo day)

## A) Hardware checks
- MPU connected message appears
- GPS serial receiving data (or fallback used)

## B) Firebase checks
- `sensor_data/latest` updates every cycle
- label + score changing

## C) Backend checks
- cloud `/api/live-data` returns latest packet
- no auth/config errors

## D) UI checks
- Live page updates in real-time
- Admin receives potholes/reports
- map loads and source badge updates

---

## 8) Common failure cases + fix

### Issue: HTTP not 200 from ESP
- wrong Firebase URL
- wrong secret
- internet issue on hotspot/Wi-Fi

### Issue: Website not updating
- backend not running/deployed
- env var mismatch in cloud
- CORS/domain mismatch

### Issue: Map blank
- Maps API key restriction for new domain
- fix allowed referrers and APIs enabled

### Issue: label mismatch
- ensure backend restarted after latest normalization fixes
- verify Firebase latest label directly

---

## 9) Security note (important)

Even in private repos, avoid long-term secret exposure.
After demo, rotate:
- Firebase secret
- admin password
- JWT secret

Then update deployed env + Arduino constants.

---

## 10) 15-minute emergency fallback plan

If cloud deploy fails just before demo:
1. Run backend on any available laptop:
   - `cd server`
   - `npm install`
   - `npm start`
2. Open `http://localhost:3000`
3. Arduino sends to Firebase as usual
4. Backend reads Firebase and updates dashboard

So your demo still works.

---

## 11) Handoff script you can tell teammate

“Use your Wi-Fi SSID/password in Arduino code, keep Firebase URL/secret same, upload ESP32, and open the deployed dashboard URL. If dashboard doesn’t move, check Firebase `sensor_data/latest` first, then backend `/api/live-data`.”

---

## 12) Final recommendation

For tomorrow:
- Keep Arduino code as-is (only Wi-Fi creds changed)
- Deploy backend tonight
- Dry-run once with another laptop hotspot
- Capture one backup screen recording of live demo flow
