# RAG Chatbot Frontend

A responsive Next.js 14+ application providing a ChatGPT-like interface for a multi-agent RAG (Retrieval-Augmented Generation) chatbot that delivers business intelligence insights.

## Features

✅ **Authentication System**
- Secure login with email/password
- Token validation on app load
- Protected routes with automatic redirect
- Persistent authentication state

✅ **Chat Interface**
- Clean message bubble design (user right, bot left)
- HTML rendering for bot responses (tables, formatting)
- Visual agent badges (color-coded by agent type)
- Multi-line textarea with keyboard shortcuts
- Real-time typing indicators
- Auto-scroll to latest messages
- Copy message functionality

✅ **Session Management**
- Past conversations sidebar
- Session title editing
- LLM-powered smart title generation
- Message count and timestamp display
- Session selection and navigation
- New chat creation

✅ **Responsive Design**
- Desktop: Sidebar + main chat area
- Tablet: Collapsible sidebar with hamburger menu
- Mobile: Full-screen chat with overlay sidebar

✅ **Additional Features**
- Dark/Light mode toggle
- Export chat as PDF/Excel
- Error handling with user-friendly messages
- Loading states and skeletons
- Empty state prompts with quick actions

## Tech Stack

- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **HTTP Client**: Axios
- **State Management**: Zustand
- **Form Handling**: React Hook Form + Zod
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend API running on `http://localhost:8000`

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env.local` file (optional):
```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── chat/              # Main chat interface
│   ├── login/             # Login page
│   ├── layout.tsx         # Root layout with providers
│   └── page.tsx           # Home page (redirects to chat)
├── components/
│   ├── chat/              # Chat-specific components
│   │   ├── chat-input.tsx
│   │   ├── chat-message.tsx
│   │   └── session-sidebar.tsx
│   ├── ui/                # shadcn/ui components
│   ├── protected-route.tsx
│   └── theme-provider.tsx
├── contexts/
│   └── auth-context.tsx   # Authentication context
├── hooks/
│   └── use-toast.ts       # Toast notification hook
└── lib/
    ├── api.ts             # API client and endpoints
    ├── store.ts           # Zustand state management
    └── utils.ts           # Utility functions
```

## API Integration

The app integrates with the following backend endpoints:

### Authentication
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `GET /auth/validate` - Token validation

### Chat
- `POST /chat` - Send message
- `GET /history` - Get chat history
- `PUT /session/{session_id}/title` - Update session title
- `POST /session/{session_id}/generate-title` - Generate smart title
- `GET /report/{session_id}` - Export report (PDF/Excel)

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | Backend API URL | `http://localhost:8000` |

## Usage

### Login
1. Navigate to `/login`
2. Enter your credentials
3. Click "Sign In"

### Chat
1. Start a new chat with the "New Chat" button
2. Type your message in the input area
3. Press Enter to send (Shift+Enter for newline)
4. View responses with agent badges indicating which agent handled the query

### Session Management
1. View past conversations in the left sidebar
2. Click a session to load it
3. Edit session titles by clicking the edit icon
4. Generate smart titles with the sparkle icon

### Export
1. Open a session
2. Click the download icon in the header
3. Choose PDF or Excel format

### Sample Queries
- "Show me today's sales"
- "How many cylinders in Nairobi?"
- "List orders from last week"
- "Who are our top customers?"
- "What's the inventory status?"

## Development

### Adding New Components

Components follow the shadcn/ui pattern. To add a new component:

```bash
# Example: Add a dialog component
npx shadcn-ui@latest add dialog
```

### Customizing Themes

Edit `src/app/globals.css` to customize color variables for light and dark modes.

### State Management

The app uses Zustand for global state. See `src/lib/store.ts` for the store structure.

## Troubleshooting

### Authentication Issues
- Ensure the backend API is running
- Check that `user_id` is being stored in localStorage
- Verify the API base URL is correct

### Connection Errors
- Confirm the backend is accessible at the configured URL
- Check CORS settings on the backend
- Verify network connectivity

### Build Errors
- Clear `.next` folder: `rm -rf .next`
- Clear node_modules: `rm -rf node_modules && npm install`
- Check for TypeScript errors: `npm run lint`

## License

MIT

## Support

For issues or questions, please open an issue in the repository.
