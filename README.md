# MoneyManager

**Track income and expenses in Indian rupees, compare spending across months, and spot repeat charges.** MoneyManager keeps your all-time balance visible while you explore a single month. You can enter transactions by hand or connect Android bank alerts through the companion backend.

[Quick start](#quick-start) · [Try it](#try-it-with-three-entries) · [Features](#features) · [Engineering](#engineering) · [Android SMS](#optional-android-sms-import) · [Deployment](#deployment) · [Backend repository](https://github.com/JanmjayGit/MoneyManager-Backend)

## Quick start

This repository contains the React frontend. You can explore the public pages without an API. Registration, account recovery, transaction storage and reports require the [Spring Boot backend](https://github.com/JanmjayGit/MoneyManager-Backend).

### 1. Install the frontend

Use Node.js 22.14 or newer in the 22.x line and npm. The production build was checked with Node.js 22.14.

```bash
git clone https://github.com/JanmjayGit/MoneyManager-Frontend.git
cd MoneyManager-Frontend
npm install
```

### 2. Connect the API

Create `.env.local` in the frontend root, alongside `package.json`.

```dotenv
API_BASE_URL=http://localhost:8080/api/v1.0
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
```

If you already have a running backend, use its origin followed by `/api/v1.0` and skip to step 3. Vite proxies browser requests from `/api/v1.0` to this address. Restart Vite after changing it. Keep database credentials, signing secrets and SMS keys on the server.

<details>
<summary>Run the backend locally with Java 21, PostgreSQL and Brevo</summary>

In a second terminal, start from the parent directory of the frontend.

```bash
git clone https://github.com/JanmjayGit/MoneyManager-Backend.git
cd MoneyManager-Backend
```

Create a PostgreSQL database named `moneymanager`. Configure the following environment variables in the backend process or your IDE run configuration. Replace the placeholders with your own values. Brevo SMTP delivers activation links, password resets and emailed reports.

```dotenv
SERVER_PORT=8080
POSTGRE_URL=jdbc:postgresql://localhost:5432/moneymanager
POSTGRE_USERNAME=<database-user>
POSTGRE_PASSWORD=<database-password>
JWT_SECRET_KEY=<output-of-openssl-rand-hex-32>
BREVO_USERNAME=<smtp-login>
BREVO_PASSWORD=<smtp-key>
BREVO_EMAIL=<verified-sender-email>
BREVO_PORT=587
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:8080
```

Generate the signing secret once with `openssl rand -hex 32`. Start Spring Boot using the included Maven wrapper.

```bash
./mvnw spring-boot:run
```

On Windows, use `mvnw.cmd spring-boot:run`. Open [the health endpoint](http://localhost:8080/api/v1.0/health) and check for `Application is running`.

</details>

### 3. Start the app

```bash
npm run dev
```

Open [localhost:5173](http://localhost:5173) or the URL printed by Vite. If the port changes, update the backend's `FRONTEND_URL` to match. Restart Vite after changing environment variables.

## Try it with three entries

Use a fresh account to see how the dashboard handles dates and repeat charges.

1. Sign up, activate your account from the email link and sign in.
2. In **Categories**, create an income category called **Salary** and an expense category called **Housing**.
3. Add these records from **Income** and **Expenses**.

| Date | Type | Name | Category | Amount |
| --- | --- | --- | --- | ---: |
| First day of last month | Expense | Rent | Housing | ₹12,000 |
| First day of this month | Income | Paycheck | Salary | ₹50,000 |
| First day of this month | Expense | Rent | Housing | ₹12,000 |

Open **Dashboard** and select this month. You should see ₹50,000 in income, ₹12,000 in expenses and **₹26,000 in all-time balance**. Both rent payments count toward the balance. Only this month's payment appears in the monthly spending chart.

**Rent** should also appear under **Recurring expenses**. MoneyManager matches expenses by name and amount against the previous month. It doesn't schedule payments or create future entries.

## Features

| Area | What you can do |
| --- | --- |
| Dashboard · `/dashboard` | Switch months, refresh data, compare income and expenses on a daily cash-flow chart, and see salary income separately. |
| Spending analysis | See each category’s total and compare the largest spending category with last month. Review recent transactions, income, expenses and recurring charges. |
| Income · `/income` and Expenses · `/expense` | Add dated entries with a name, amount, category and emoji. Change an entry's category or confirm deletion. Review current-month records, daily totals, average entry and largest entry. |
| Reports | Download separate Excel reports from Income and Expenses or send them to your registered email. |
| Categories · `/category` | Create, edit and delete income and expense categories. Pick emoji icons to identify them in the ledger. |
| Find transactions · `/filter` | Search by transaction name, type and date range, including earlier months. Sort by date, amount or category in either direction. |
| Account · `/signup` and `/login` | Register with an optional profile photo, activate by email, sign in, change your password and sign out. |
| Recovery · `/forgot-password` and `/reset-password` | Request a reset email and follow the link to choose a new password. |
| Public pages · `/`, `/about` and `/contact` | Explore the product, read common questions and send an inquiry through the contact form. |
| Optional SMS import | Forward supported bank alerts, review uncertain transactions on the dashboard and correct categories for future imports. |

## Engineering

The frontend uses **React 19**, **React Router 7**, **Vite 7**, **Tailwind CSS 4**, custom CSS, **Axios** and **Recharts**. Lucide provides interface icons and React Hot Toast displays feedback.

| Start here | Design decision |
| --- | --- |
| [Dashboard report](src/pages/Home.jsx) | Fetches the summary, income, expenses and categories concurrently. A single expense date range covers two months for comparisons. The dashboard sums amounts in paise before formatting them as INR. |
| [RecordBook](src/components/RecordBook.jsx) and [EntryDialog](src/components/EntryDialog.jsx) | Income and expenses share the list, chart, category editor and entry dialog. Each page supplies its own API actions. |
| [Router](src/App.jsx) and [Axios client](src/util/axiosConfig.jsx) | Route guards check for a local token. The request interceptor adds a bearer token to protected requests. The backend enforces authorization. |
| [Ring](src/components/Ring.jsx) | Checks the reduced-motion preference and WebGL 2 support before dynamically importing Three.js. |
| [API endpoints](src/util/apiEndpoints.js) | Keeps backend paths and the Cloudinary upload URL together so service changes are easy to locate. |

### Project structure

```text
public/             Static files served directly
src/
├── main.jsx        React entry point
├── App.jsx         Routes, redirects and toast notifications
├── assets/         Images and branding
├── components/     Layouts, forms, dialogs, charts and styles
├── context/        Shared application state
├── hooks/          User profile loading
├── pages/          Public, account and finance screens
└── util/           API client, validation, uploads and chart helpers
vite.config.js      React and Tailwind plugins
vercel.json         Client-side routing and cache headers
```

## Optional Android SMS import

This integration forwards selected bank messages from **MacroDroid** to your backend. It requires a backend version with SMS support and routes imports to **one configured profile**. Manual tracking works without it.

1. Generate a separate secret with `openssl rand -hex 32`. In the backend host's environment settings, set `SMS_API_KEY` to that secret and `SMS_PROFILE_ID` to the active account ID from the profile response. Optionally set `SMS_EMPLOYER_NAME` to help identify salary credits. Restart the backend. Categories are created as needed.
2. In MacroDroid, restrict incoming SMS triggers to your bank sender IDs and debit or credit alerts. **Exclude OTP and verification messages on the phone before forwarding.** The full message leaves your device.
3. Configure an HTTP Request action using the settings below. Keep certificate validation enabled and redirects disabled. Grant SMS permission and enable the macro.

| Setting | Value |
| --- | --- |
| Method | `POST` |
| URL | `https://YOUR-BACKEND-DOMAIN/api/transactions/sms` |
| Header | `x-api-key` with the raw SMS secret |
| Content type | `text/plain` |
| Body | Magic Text → SMS Message |

The SMS endpoint **omits** `/v1.0`. Keep the key out of frontend files and shared macros. Unresolved messages are stored for review, so avoid logging request bodies and secret headers.

- **201** means the entry was saved. Refresh the dashboard for the transaction month.
- **202** means the alert needs review. Check the type, category, name, amount and date under **Needs review**, then save.
- **200** means the alert was ignored or identified as a duplicate.

To correct an import, select the category beneath the entry name in Income or Expenses. For a recognized payee, the backend remembers the choice for future alerts of the same type. Check imported entries against your bank statement.

## Deployment

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Produce the production bundle in `dist/` |
| `npm run preview` | Serve the existing build locally |

For profile image uploads, set `VITE_CLOUDINARY_CLOUD_NAME` in Vercel before building. The cloud name is public. Keep the Cloudinary API secret on the server.

On Vercel, import the frontend repository, set `API_BASE_URL` to your HTTPS API base including `/api/v1.0`, build with `npm run build` and publish `dist`. The included [Vercel configuration](vercel.json) supports direct visits to nested routes. On other hosts, proxy `/api/v1.0/*` to the backend before routing application paths to `/index.html`. The proxy accepts the legacy `VITE_API_URL` setting as a fallback.

Set the backend's `FRONTEND_URL` and `BACKEND_URL` to the deployed origins. Verify email links and refresh a protected page after signing in. Rebuild the frontend whenever the API base changes.

### Integration settings and troubleshooting

- **Profile photos** use a Cloudinary cloud name in [apiEndpoints.js](src/util/apiEndpoints.js) and an unsigned upload preset in [uploadProfileImage.js](src/util/uploadProfileImage.js). Replace both with your own settings.
- **Contact messages** go through Web3Forms. Replace the form access key in [Contact.jsx](src/pages/Contact.jsx) with one connected to your inbox.
- **Missing records** can be a date issue. Income and Expenses show the current month. Use the dashboard month selector or Find transactions for older records.
