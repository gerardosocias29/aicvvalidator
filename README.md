# AI CV Validator

A full-stack Next.js application that validates CV information against uploaded PDF files using AI. Built with the T3 Stack (TypeScript, tRPC, Prisma, PostgreSQL) and enhanced with AI validation capabilities.

## Features

- **CV Data Entry**: Form to enter personal information, skills, and experience
- **PDF Upload**: Secure file upload with validation (PDF only, max 10MB)
- **AI Validation**: Compare entered data against CV content using AI
- **Real-time Results**: Detailed validation results with confidence scores
- **User Dashboard**: View submission history and validation results
- **Authentication**: NextAuth.js integration for user management
- **Modern UI**: Beautiful, responsive interface with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14 with App Router, React, TypeScript
- **Backend**: tRPC for type-safe APIs, Node.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **Styling**: Tailwind CSS with shadcn/ui components
- **AI Integration**: OpenAI API (simulated for demo)
- **File Upload**: Custom API endpoint with validation

## Prerequisites

- Node.js 18+ 
- PostgreSQL database
- OpenRouter API key (for real AI validation)

## Setup Instructions

### 1. Clone and Install

```bash
git clone <repository-url>
cd aicvvalidator
npm install
```

### 2. Environment Configuration

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/aicvvalidator"

# NextAuth
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Authentication Providers (optional)
DISCORD_CLIENT_ID=""
DISCORD_CLIENT_SECRET=""

# OpenRouter (for AI validation)
OPENROUTER_API_KEY="your-openrouter-api-key"
```

### 3. Database Setup

Start the PostgreSQL database:

```bash
# Using the provided script
./start-database.sh

# Or manually start PostgreSQL and create database
createdb aicvvalidator
```

Push the schema to the database:

```bash
npm run db:push
```

### 4. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Usage

### For Users

1. **Submit CV**: Fill out the form with your information and upload your CV PDF
2. **AI Validation**: The system will compare your entered data with the CV content
3. **View Results**: See detailed validation results with field-by-field analysis
4. **Dashboard**: Sign in to view your submission history

### For Developers

#### Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── _components/       # React components
│   ├── api/              # API routes
│   └── dashboard/        # Dashboard page
├── server/               # Backend logic
│   ├── api/             # tRPC routers
│   └── auth/            # Authentication
├── trpc/                # tRPC client setup
└── styles/              # Global styles
```

#### Key Components

- **CVValidationForm**: Main form component with file upload
- **DashboardContent**: User dashboard for viewing submissions
- **cv.ts**: tRPC router for CV operations
- **upload/route.ts**: File upload API endpoint

#### Database Schema

- **CVSubmission**: Stores CV data and file paths
- **CVValidationResult**: Stores AI validation results
- **User**: User accounts (NextAuth integration)

## API Endpoints

### tRPC Endpoints

- `cv.submit`: Submit CV data
- `cv.updateFilePath`: Update file path after upload
- `cv.validate`: Run AI validation
- `cv.getValidationResult`: Get validation results
- `cv.getUserSubmissions`: Get user's submission history

### REST Endpoints

- `POST /api/upload`: Upload PDF files
- `GET/POST /api/auth/*`: Authentication endpoints

## AI Validation

The application includes real AI validation using OpenRouter API:

1. **PDF Text Extraction**: Uses `pdf-parse` to extract text from uploaded PDF files
2. **AI Comparison**: Sends CV text and user data to OpenRouter for intelligent comparison
3. **Detailed Results**: Provides field-by-field validation with confidence scores
4. **Fallback System**: Falls back to simulation if AI is unavailable

### OpenRouter Integration

The AI validation uses OpenRouter's API to access various AI models (default: GPT-4o-mini). The system:

- **Extracts text** from uploaded PDF files using `pdf-parse`
- **Sends structured prompts** to OpenRouter for validation
- **Parses JSON responses** from AI for detailed results
- **Handles errors gracefully** with fallback to simulation

### Testing AI Integration

Visit `/test-ai` to test the AI validation without uploading files. This page allows you to:

- Configure test data manually
- Test AI responses in real-time
- View raw AI responses
- Debug validation issues

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables
4. Deploy

### Docker

```bash
# Build image
docker build -t aicvvalidator .

# Run container
docker run -p 3000:3000 aicvvalidator
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions, please open an issue on GitHub.
