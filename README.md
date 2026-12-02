# Jarvis — your personal command center

Jarvis is a small, private-by-account dashboard for tasks and notes. It runs as a website and can be added to the Home Screen on iPhone or installed in a Windows browser. The site can be online while your computer is off; loading and saving your information needs an internet connection.

The first release includes:

- A daily overview with tasks due today, upcoming tasks, and recent notes.
- Tasks with an optional due date and a done/not-done state.
- Simple notes for ideas and reminders.
- Google sign-in through Supabase Auth.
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

### 1. Create the Supabase project

1. Sign in to [Supabase](https://supabase.com/) and create a project on the Free plan. Choose a project password and keep it somewhere safe; Jarvis itself does not need that password.
2. Wait until the project is ready.
3. In the project, open **SQL Editor**, create a query, and paste the contents of [`supabase/setup.sql`](supabase/setup.sql). Select **Run** once.
4. In **Project Settings → API Keys** (or the project's **Connect** panel), copy the Project URL and a **publishable** key (`sb_publishable_…`). Do not copy a secret key.

### 2. Turn on Google sign-in

1. In Google Cloud Console, create or select a project, then open **Google Auth Platform** and configure the app information and audience. If the app is in testing mode, add your Google account as a test user.
2. Create an OAuth client with type **Web application**.
3. For its authorized redirect URI, enter `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback` using your Supabase project's reference in place of `YOUR_PROJECT_REF`.
4. In Supabase, open **Authentication → Sign In / Providers → Google**. Enable Google, then paste the OAuth client ID and client secret from Google. Keep the secret in Supabase only.
5. In Supabase, open **Authentication → URL Configuration**. After you deploy Jarvis, set the Site URL to the full GitHub Pages address (including the repository path), for example `https://YOUR_GITHUB_NAME.github.io/jarvis/`. Add that same URL to the allowed redirect URLs.

Google changes the names and placement of setup pages occasionally. Supabase's current [Google sign-in guide](https://supabase.com/docs/guides/auth/social-login/auth-google) shows the latest dashboard fields.

### 3. Install and publish the app

1. Install [Node.js](https://nodejs.org/) and [GitHub Desktop](https://desktop.github.com/) on Windows.
2. In GitHub, create a new **public** repository named `jarvis`.
3. Open GitHub Desktop, choose **File → Add local repository**, and select the folder containing this Jarvis project. If asked, choose **Create a repository** first. Review the file list; `.env.local` must not be included.
4. In GitHub Desktop, choose **Publish repository** and publish it to GitHub. Keep the repository public for the free GitHub Pages plan.
5. On GitHub, open the repository's **Settings → Secrets and variables → Actions → Variables**. Add these two repository variables:
   - `VITE_SUPABASE_URL` — your Supabase Project URL.
   - `VITE_SUPABASE_PUBLISHABLE_KEY` — your Supabase publishable key.
6. Open **Settings → Pages** and set the deployment source to **GitHub Actions**.
7. In GitHub Desktop, commit and push any change to the `main` branch. The **Actions** tab will show the build and publish steps. When they finish, the Pages link appears under **Settings → Pages**.
8. Copy that exact Pages link into Supabase's Site URL and allowed redirect URLs (step 2.5). Push a small commit to start another deployment after changing the URL.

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
