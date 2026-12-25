# 🔗 Linkly — Smart URL Shortener

A modern, full-stack URL shortener built with **Next.js, MongoDB and Tailwind CSS**. Create short, shareable links, organize them into groups, and track their performance through an interactive dashboard.

<p align="center">
  <a href="https://linkly-five-navy.vercel.app/"><strong>🌐 Live Demo</strong></a>
  &nbsp; • &nbsp;
  <a href="https://github.com/anshgupta3772/linkly"><strong>💻 GitHub Repository</strong></a>
</p>

---

## ✨ Features

- **URL Shortening** — Convert long URLs into short, shareable links.
- **Custom Aliases** — Create personalized short links.
- **Google Authentication** — Secure sign-in using Google OAuth.
- **Link Management** — Create, edit, delete and manage your links.
- **Link Groups** — Organize links into custom groups.
- **Drag and Drop** — Easily assign links to groups.
- **Analytics Dashboard** — Track clicks, total links, average clicks and top-performing links.
- **Click Tracking** — Monitor link engagement and last-click activity.
- **Dark and Light Mode** — Switch between two carefully designed themes.
- **Responsive Design** — Optimized for desktop, tablet and mobile devices.
- **Interactive UI** — Magnetic buttons, cursor interactions, animated statistics and visual effects.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack React framework |
| React | User interface |
| JavaScript | Application logic |
| Tailwind CSS | Styling |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modeling |
| Auth.js (NextAuth.js) | Google authentication |
| nanoid | Short URL generation |
| dnd-kit | Drag-and-drop interactions |
| Lucide React | Icons |
| Vercel | Deployment |

## 📸 Screenshots

<!-- Add your project screenshots here -->

<!--
![Linkly Dashboard](screenshots/dashboard.png)
![Linkly Dark Mode](screenshots/dark-mode.png)
![Linkly Link Management](screenshots/link-management.png)
-->

## 🚀 Getting Started

Follow these instructions to run Linkly locally.

### 1. Clone the repository

```bash
git clone https://github.com/anshgupta3772/linkly.git
```

### 2. Navigate to the project

```bash
cd linkly
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the root directory:

```env
MONGODB_URI=your_mongodb_connection_string

NEXT_PUBLIC_APP_URL=http://localhost:3000

AUTH_SECRET=your_auth_secret

AUTH_GOOGLE_ID=your_google_client_id

AUTH_GOOGLE_SECRET=your_google_client_secret
```

**Important:** Never commit `.env.local` or expose your credentials publicly.

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔐 Authentication Setup

Linkly uses Google OAuth through Auth.js.

To configure authentication:

1. Create an OAuth 2.0 Client ID in Google Cloud Console.
2. Configure the authorized JavaScript origins.
3. Add the following authorized redirect URI:

```text
http://localhost:3000/api/auth/callback/google
```

4. Add your Google Client ID and Client Secret to `.env.local`.
5. Configure the corresponding environment variables in Vercel for production.

## 📁 Project Structure

```text
linkly/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   ├── groups/
│   │   └── links/
│   ├── [shortCode]/
│   ├── layout.js
│   ├── page.js
│   └── globals.css
│
├── components/
│   ├── Groups.js
│   ├── LinkCard.js
│   ├── LinkList.js
│   ├── Navbar.js
│   ├── Providers.js
│   ├── Stats.js
│   ├── ThemeProvider.js
│   └── URLForm.js
│
├── lib/
│   ├── models/
│   ├── mongodb.js
│   └── mongodb-client.js
│
├── auth.js
├── package.json
└── .env.local
```

## 🌐 Deployment

Linkly is deployed using Vercel.

**Live Application:** https://linkly-five-navy.vercel.app/

To deploy your own version:

1. Fork or clone this repository.
2. Import the repository into Vercel.
3. Configure the required environment variables.
4. Configure your production Google OAuth callback URL.
5. Deploy your application.

## 🔮 Future Improvements

Potential enhancements for future versions:

- QR code generation for shortened URLs.
- Link expiration and scheduling.
- Advanced analytics and traffic charts.
- Public link sharing and team collaboration.
- Exportable analytics reports.

## 👨‍💻 Author

**Ansh Gupta**

B.Tech — Artificial Intelligence and Machine Learning

- GitHub: [@anshgupta3772](https://github.com/anshgupta3772)
- Project: [Linkly](https://linkly-five-navy.vercel.app/)

---

<p align="center">
  Built with ❤️ using Next.js and MongoDB.
</p>
