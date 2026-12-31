#  DevDeck Client

DevDeck is a personal workspace built to help developers keep everything in one place. From useful links and GitHub repositories to code snippets, notes, API endpoints, and project ideas, you can organize your resources into one searchable deck and easily find them whenever you need them.

**[Live Demo](https://devdeck-two.vercel.app)** · **[Server Repository](https://github.com/Muna-Rahman/DevDeck-server)**

##  Features

- **Six card types:** Resource Link, GitHub Repository, Snippet, Markdown Note, API Endpoint, and Project Idea.
- **Custom categories** to organize cards beyond the built-in options.
- **Drag and drop** to reorder cards or move them between collections using a mouse or keyboard.
- **Code editor** powered by Monaco, with error checking for JavaScript, TypeScript, and JSON.
- **Markdown notes** with GitHub Flavored Markdown preview.
- **AI assist** to generate code from a description or write a description based on your code.
- **Search** across cards and snippets directly from the navbar.
- **Bookmarks and tags** to keep important resources easy to find (up to 10 tags per card).
- **Account management:** Sign up, sign in, update your name or password, and delete your account.
- **Personalisation:** Light and dark themes, three font sizes, and generated avatars.

##  Tech Stack

| Area | Technology | Version | Used for |
| --- | --- | --- | --- |
| Language | JavaScript (ES modules, JSX) | | All source code |
| Framework | Next.js (App Router) | 16.2.9 | Routing, layouts, rewrites, route protection |
| UI library | React, React DOM | 19.2.4 | Components, Context state, portals |
| Styling | Tailwind CSS | 4.3.1 | Utility classes and theme |
| Styling | @tailwindcss/postcss | 4.3.1 | PostCSS build step |
| Styling | Custom CSS | | Lamp toggle, flip tabs, drawer and entrance animations |
| Components | @heroui/react | 3.2.1 | Buttons on the landing page |
| Components | @heroui/styles | 3.2.1 | Installed, not imported yet |
| Icons | @gravity-ui/icons | 2.18.0 | Main icon set |
| Icons | lucide-react | 1.24.0 | Extra icons |
| Fonts | Geist, Geist Mono via `next/font` | | Body and code text |
| Editor | @monaco-editor/react | 4.7.0 | Code and Markdown editing |
| Auth | better-auth (React client) | 1.6.22 | Sessions and account actions |
| Linting | ESLint | 9.39.4 | Code checks |
| Package manager | npm | | `package-lock.json` |
| Hosting | Vercel | | Production deployment |

## 🚀 Getting Started

To run DevDeck locally, you'll need **Node.js 20.9 or newer** and a running [DevDeck server](https://github.com/Muna-Rahman/DevDeck-server).

Clone the client repository and install the dependencies:

```bash
git clone https://github.com/Muna-Rahman/DevDeck-client.git
cd DevDeck-client
npm install
```

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Make sure to set this variable before building as well, since the auth rewrite in `next.config.mjs` depends on it.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📜 Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## 📁 Project Structure

```text
src/
├── app/
│   ├── (dashboard)/     # dashboard and settings
│   ├── bookmarks/
│   ├── cards/
│   ├── snippets/
│   ├── profile/
│   ├── login/
│   ├── register/
│   ├── layout.js        # root layout, fonts, theme script
│   └── page.js          # landing page
├── components/          # shared UI, plus landing/ sections
├── context/             # theme, sidebar, font size, bookmarks
├── hooks/               # useAuthGuard
├── lib/                 # auth client, AI helper, tags, auth cookie
└── proxy.js             # redirects signed-out visitors
```

## 🔐 How Route Protection Works

Since the session cookie belongs to the API's domain, the client cannot directly read it on the server. To handle this, DevDeck uses three layers of protection:

1. `proxy.js` checks for a small hint cookie and redirects signed-out visitors early.
2. `AuthGuard` verifies the actual session before displaying private pages.
3. The API checks the session again on every protected request.

## ☁️ Deployment

You can deploy the client through Vercel:

1. Import the repository into Vercel.
2. Add `NEXT_PUBLIC_API_URL` with your deployed server URL.
3. Deploy the project.
4. Make sure the client URL is included in the server's CORS and trusted origins settings.

## 👩‍💻 Author

**Mahbuba Rahman Chowdhury**  
**Mahbuba Ferdous Nemme**
