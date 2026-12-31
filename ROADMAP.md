# SumanExpress Development & Deployment Roadmap (Solo/Free Tier Focus)

## 1. Tech Stack (Zero/Low Cost)
- **Frontend:** React Native (via Expo)
- **Backend:** Supabase (Generous Free Tier)
- **Maps/Location:** Google Maps API (Free tier usage)
- **Payments:** PayMongo (or Stripe) - Sandbox testing is free.
- **Hosting/Deployment:**
  - **Web:** Vercel (Free)
  - **Mobile:** Expo Go (Development) / EAS Build (Managed builds, free for initial testing).

## 2. Infrastructure & Setup Roadmap
1. **GitHub Repository:** Host all code here.
2. **Supabase Setup:** Create project, set up Database Tables (`orders`, `profiles`, `products`), enable Auth, and use the Supabase URL and ANON key in your `.env` file.
3. **Expo Setup:** Initialize project with `npx create-expo-app@latest`. Use Expo Router for navigation (handles web and mobile seamlessly).
4. **Environment Variables:** Never commit these. Use `.env` locally and configure them in your Vercel project dashboard.

## 3. CI/CD Pipeline (Free Strategy)
*Goal: Automated deployment whenever you push to the `main` branch.*

1. **GitHub Actions:** Set up a `.github/workflows/deploy.yml` file.
2. **Workflow:** 
   - On `push` to `main`:
     - Run `npm install`
     - Run `npm test` (if applicable)
     - Build web app (`npx expo export -p web`)
     - Deploy to Vercel (requires `vercel-cli` configured in GitHub secrets).

## 4. App Store Submission (The "Hard" Part)
*Note: While infrastructure is "free," Apple/Google developer accounts cost money ($99/yr for Apple, $25 one-time for Google).*

1. **Roadmap:**
   - **Phase A (Web First):** Deploy as a Progressive Web App (PWA). This is completely free and accessible via mobile browsers.
   - **Phase B (Testing):** Use **EAS Build** (free tier) to create `APK` (Android) or `IPA` (iOS - requires macOS or cloud build) files for local testing.
   - **Phase C (Submission):** Only when you have revenue/users should you pay for the Developer Accounts.
   - **Submission Checklist:** 
     - App Store Connect / Play Console account.
     - App metadata (Screenshots, Privacy Policy - *crucial*).
     - Signed build artifacts (EAS manages this signing process automatically).

## 5. Next Steps
1. Initialize your project.
2. Connect your repository to Supabase and Vercel.
3. Build the core Order system (Form -> Database).
