# Jarvis — your personal command center

Jarvis is a small, private-by-account dashboard for tasks and notes. It runs as a website and can be added to the Home Screen on iPhone or installed in a Windows browser. The site can be online while your computer is off; loading and saving your information needs an internet connection.

The first release includes:

- A daily overview with tasks due today, upcoming tasks, and recent notes.
- Tasks with an optional due date and a done/not-done state.
- Simple notes for ideas and reminders.
- A Google sign-in flow, ready for the Google OAuth setup below.
- A responsive, installable PWA.

AI chat, web search, calendar sync, habits, food tracking, and other areas are future work.

## Important privacy and cost notes

- The free GitHub Pages plan publishes from a **public repository**, so this app's source code is visible. Never put journal entries, passwords, private keys, or personal data in the repository.
- The browser app uses only Supabase's project URL and **publishable** key. Those values identify the project; Supabase Row Level Security protects the records. Never use a Supabase secret or service-role key in a browser app, GitHub file, or GitHub Actions variable.
- Supabase currently lists its Free plan at $0, with projects paused after one week of inactivity. An inactive project may need to be resumed in the Supabase dashboard. Check the current [Supabase pricing page](https://supabase.com/pricing) before setup.
- GitHub Pages and Supabase usage limits and terms can change. This setup does not enable paid services or request a payment method.
- Your tasks and notes are stored online. They need an internet connection and an active Supabase project to load.

## Set up Jarvis

### Before you begin: create the accounts you need

1. Create a [GitHub account](https://github.com/signup) if you do not already have one. GitHub's terms require users to be at least 13; some countries have a higher minimum age. Use your real information and follow any approval steps the signup page shows.
2. Google sign-in requires a Google account, and configuring it also requires access to Google Cloud Console. Google's minimum age for managing an account depends on your country. If you are not old enough under your country's rules, ask a parent or guardian to help with an eligible account rather than entering a different birth date.
3. Never send account passwords, sign-in codes, recovery codes, or Google OAuth secrets in chat. Enter them only on the official GitHub, Google, or Supabase pages.

### 1. Supabase project (already created)

The [Jarvis Supabase project](https://supabase.com/dashboard/project/srxxsggenlqructamjsr) is already set up on the Free plan. Its project URL is `https://srxxsggenlqructamjsr.supabase.co`. The `tasks` and `notes` tables are created, and their private access rules have been checked. You do not need to create another project or run the setup SQL again.

The browser app uses the project's **publishable** key. It is already connected locally and saved in the GitHub Actions variables for publishing. If you ever need it, find it under **Project Settings → API Keys**. Do not use or share a secret/service-role key.

### 2. Turn on Google sign-in

1. In Google Cloud Console, create or select a project, then open **Google Auth Platform** and configure the app information and audience. If the app is in testing mode, add your Google account as a test user.
2. Create an OAuth client with type **Web application**.
3. For its authorized redirect URI, enter `https://srxxsggenlqructamjsr.supabase.co/auth/v1/callback`.
4. In Supabase, open **Authentication → Sign In / Providers → Google**. Enable Google, then paste the OAuth client ID and client secret from Google. Keep the secret in Supabase only.
5. In Supabase, open **Authentication → URL Configuration**. Set the Site URL to `https://lymesalt-prog.github.io/jarvis/` and add that same address to the allowed redirect URLs. For local development, also add `http://localhost:5173/` to the allowed redirect URLs.

Google changes the names and placement of setup pages occasionally. Supabase's current [Google sign-in guide](https://supabase.com/docs/guides/auth/social-login/auth-google) shows the latest dashboard fields.

### 3. GitHub Pages (already published)

The source is in the [public Jarvis repository](https://github.com/lymesalt-prog/jarvis). GitHub Actions has the two Supabase project variables, and Pages is set to publish from GitHub Actions. The first build and deployment succeeded. The live site is [https://lymesalt-prog.github.io/jarvis/](https://lymesalt-prog.github.io/jarvis/).

Future pushes to the `main` branch publish an updated version automatically. The ignored local `.env.local` file is not in the repository. Google sign-in will work after you finish step 2.

The publishable key is intended for browser apps and is protected by the database policies. Do not place the Supabase secret key in GitHub, the source code, or the browser.

### 4. Add Jarvis to your devices

- **Windows 11:** open the Pages link in Edge or Chrome. Use the install icon in the address bar, or the browser menu's **Install this site as an app** option.
- **iPhone:** open the Pages link in Safari, tap **Share**, then **Add to Home Screen**. Open Jarvis from its new Home Screen icon.

Sign in with the same Google account on each device to see the same private lists.

## Run on this computer

1. Copy `.env.example` to a new file named `.env.local` in the project folder.
2. In `.env.local`, replace the sample values with the Supabase Project URL and publishable key. Do not add the Supabase secret key.
3. Open PowerShell in the project folder and run:

   ```powershell
   npm install
   npm run dev
   ```

4. Open the local address printed in PowerShell. Stop the local preview with **Ctrl+C**.

## Data and access rules

`supabase/setup.sql` creates `tasks` and `notes`, adds indexes, and enables Row Level Security. Each row is tied to the user's Supabase Auth ID. Read, add, update, and delete policies all check that ID; updates cannot transfer a row to a different user. The app also filters its queries by the signed-in user's ID, while the database remains the actual access-control boundary.

## Verify the setup

- Sign in on both a Windows browser and an iPhone; reload and confirm the same tasks and notes appear.
- Add, edit, complete, and delete a task; reload to confirm the changes remain.
- Add, edit, and delete a note; reload to confirm the changes remain.
- Sign out; confirm task and note screens are no longer available.
- Confirm database policies are enabled on both tables in Supabase's Table Editor.
- Install the site on each device and open it from the installed icon.
- Turn off the Windows PC and confirm the hosted app still loads on the iPhone over the internet.
- If the project has been unused for a week, check whether Supabase paused it and resume it if needed.
