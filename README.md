# Telescope Client

A modern React-based frontend for the Telescope People Management Platform. Built with Vite, React 18, TypeScript, and Tailwind CSS.

## Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite 5
- **Language**: TypeScript 5.6
- **Styling**: Tailwind CSS 3.4
- **State Management**: Zustand 5
- **Routing**: React Router DOM 6
- **HTTP Client**: Axios
- **UI Components**: Radix UI + Custom components

## Prerequisites

- Node.js 18 or higher
- npm or yarn
- [Telescope Server](https://github.com/your-org/telescope-server) running on port 9999

## Installation

1. Clone the repository:

```bash
git clone https://github.com/your-org/telescope-client.git
cd telescope-client
```

2. Install dependencies:

```bash
npm install
```

## Running the Application

### Development Mode

Start the development server with hot-reload:

```bash
npm run dev
```

The application will be available at **http://localhost:3001**

### Production Build

Build the application for production:

```bash
npm run build
```

### Preview Production Build

Preview the production build locally:

```bash
npm run preview
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server on port 3001 |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## Configuration

### Environment Variables

The application proxies API requests to the backend server. By default, it expects the backend at `http://localhost:9999`.

To modify the proxy configuration, edit `vite.config.ts`:

```typescript
server: {
  port: 3001,
  proxy: {
    '/api': {
      target: 'http://localhost:9999',
      changeOrigin: true,
    },
  },
}
```

### Path Aliases

The project uses `@` as an alias for the `src` directory:

```typescript
import { Button } from '@/components/ui/button';
```

## Project Structure

```
telescope-client/
├── public/              # Static assets
│   └── telescope.svg    # Application icon
├── src/
│   ├── components/      # React components
│   │   ├── employees/   # Employee-related components
│   │   ├── layout/      # Layout components (Header, Sidebar)
│   │   ├── ui/          # Reusable UI components
│   │   └── vacations/   # Vacation-related components
│   ├── hooks/           # Custom React hooks
│   ├── lib/             # Utility libraries
│   ├── pages/           # Page components
│   ├── services/        # API service functions
│   ├── store/           # Zustand state stores
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   ├── App.tsx          # Main application component
│   ├── main.tsx         # Application entry point
│   └── index.css        # Global styles
├── index.html           # HTML entry point
├── vite.config.ts       # Vite configuration
├── tailwind.config.js   # Tailwind CSS configuration
├── tsconfig.json        # TypeScript configuration
└── package.json         # Project dependencies
```

## API Integration

The client communicates with the Telescope Server API. All API calls are proxied through Vite's development server to avoid CORS issues.

### Authentication

The application uses JWT-based authentication. Tokens are stored in the auth store (Zustand) and automatically included in API requests.

Default admin credentials for development:
- **Email**: admin@inorain.com
- **Password**: admin123

## Development Notes

### Adding New Pages

1. Create a new component in `src/pages/`
2. Add the route in `src/App.tsx`
3. Update navigation in `src/components/layout/Sidebar.tsx`

### Creating New Components

1. Create component in appropriate `src/components/` subdirectory
2. Use Tailwind CSS for styling
3. Export from barrel file if applicable

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is proprietary software.
