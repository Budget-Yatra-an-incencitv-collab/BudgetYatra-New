# BudgetYatra — AI Travel Planner

BudgetYatra is a full-stack MERN AI travel planning application that combines a polished, responsive BudgetYatra interface with an Express + MongoDB + Groq AI backend.

> All AI-generated prices, hotel suggestions, food recommendations, and itineraries are estimates intended for trip planning and should be verified before booking.

## Key Features

- **Reference BudgetYatra UI**: Playfair Display + DM Sans typography, saffron (`#F97316`) & teal (`#0F766E`) palette, responsive across mobile, tablet, and desktop (`320px` to `1920px`).
- **Real Groq AI Generation**: Generates structured day-by-day itineraries tailored to destination, budget, days, travelers, **travel type** (`Solo`, `Couple`, `Family`, `Friends Group`), **budget category** (`Budget`, `Mid-range`, `Premium`), and **multiple travel interests**.
- **Server-Side Budget Math**: Calculates exact totals from `expenseBreakdown` (`stay`, `food`, `transport`, `activities`, `miscellaneous`) and assigns `within_budget`, `near_budget`, or `over_budget`.
- **Rich Trip Insights**: Displays hotel recommendations, food spots, transportation suggestions, hidden gems, and budget/safety travel tips when provided by AI.
- **MongoDB Persistence & Session Privacy**: Saves trips to MongoDB Atlas. Previous trips are scoped to an anonymous browser session (`X-Session-Id`) with zero signup required so private histories are not exposed publicly.
- **Explicit Trip Sharing**: Owners can generate a shareable link (`/trips/:id?share=<token>`) with `POST /api/trips/:id/share`. Direct URL access and page refresh are supported via React Router.
- **PDF Download**: Lazy-loaded `jsPDF` exporter with BudgetYatra branding, vector `₹` currency rendering, KPI cards, budget breakdown bars, full day-wise itinerary, recommendations, tips, and automatic page breaks.
- **Popular Destination Auto-Fill**: Clicking any trending destination populates destination, suggested budget, days, and travelers while preserving user selections.

## Project Structure

```text
budgetyatra-ai-travel-planner/
├── client/
│   ├── public/_redirects
│   ├── netlify.toml
│   ├── .env.example
│   └── src/
│       ├── api/tripApi.js
│       ├── components/
│       │   ├── common/      # ErrorBoundary, ErrorMessage, Loader
│       │   ├── home/        # Hero, Statistics, HowItWorks, PopularDestinations, AIFeatures, WhyChooseUs, Testimonials, CTASection
│       │   ├── layout/      # Navbar, Footer
│       │   ├── planner/     # TripForm, TravelTypeSelector, BudgetSelector, InterestSelector
│       │   └── results/     # TripSummary, ExpenseBreakdown, ItineraryTimeline, TravelTips, TripActions, PreviousTrips
│       ├── hooks/useTrip.js
│       ├── pages/           # HomePage, TripDetailPage
│       └── utils/           # formatCurrency, formatDate, generatePDF, session, validation
└── server/
    ├── .env.example
    └── src/
        ├── config/db.js
        ├── controllers/tripController.js
        ├── middleware/errorHandler.js
        ├── models/Trip.js
        ├── routes/tripRoutes.js
        ├── services/aiService.js
        ├── utils/validateTripInput.js
        ├── app.js
        └── server.js
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Backend health check (`{ status: "ok" }`) |
| `POST` | `/api/trips/generate` | Validate input, generate trip via Groq AI, compute budget status, save to MongoDB |
| `GET` | `/api/trips` | Fetch trips belonging to the requesting `X-Session-Id` (returns `[]` if missing) |
| `GET` | `/api/trips/:id` | Fetch a trip by ID (requires owner `X-Session-Id` or valid `?share=<shareToken>`) |
| `POST` | `/api/trips/:id/share` | Enable explicit sharing for a trip owned by `X-Session-Id` and return `shareToken` |

### Sample Request (`POST /api/trips/generate`)

```json
{
  "destination": "Manali",
  "days": 5,
  "travellers": 2,
  "totalBudget": 20000,
  "travelType": "Couple",
  "accommodation": "Mid-range",
  "interests": ["Nature", "Adventure", "Food"]
}
```

### Budget Category Mapping

| Frontend Label | Backend `accommodation` Value |
|----------------|-------------------------------|
| Budget | `Budget` |
| Mid-Range | `Mid-range` |
| Luxury | `Premium` |

## MongoDB Trip Schema Summary

- `destination` (String, required)
- `days` (Number, 1–30, required)
- `travellers` (Number, 1–50, required)
- `totalBudget` (Number, min 500, required)
- `travelType` (Enum: `Solo`, `Couple`, `Family`, `Friends Group`, default `Solo`)
- `accommodation` (Enum: `Budget`, `Mid-range`, `Premium`, required)
- `interests` (Array of Strings, required)
- `tripTitle`, `summary` (Strings, required)
- `itinerary` (Array of `{ day, title, morning, afternoon, evening, foodSuggestion, estimatedCost }`)
- `expenseBreakdown` (`{ stay, food, transport, activities, miscellaneous }`)
- `estimatedTotalCost` (Number, server-calculated)
- `budgetStatus` (Enum: `within_budget`, `near_budget`, `over_budget`)
- `hotelRecommendations`, `foodRecommendations`, `transportationSuggestions`, `hiddenGems`, `travelTips`
- `ownerSessionId` (String, hidden with `select: false`)
- `isShared` (Boolean, default `false`)
- `shareToken` (String, unique sparse index)
- `createdAt`, `updatedAt` (Mongoose timestamps)

## Local Setup

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
# Fill in MONGODB_URI, GROQ_API_KEY, GROQ_MODEL, CLIENT_URL
npm run dev
```

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env
# Set VITE_API_BASE_URL=http://localhost:5000/api
npm run dev
```

Open `http://localhost:5173`.

## Production Deployment

### Backend — Render
- Root Directory: `budgetyatra-ai-travel-planner/server`
- Build Command: `npm install`
- Start Command: `npm start`
- Health Check Path: `/api/health`
- Environment Variables: `PORT`, `MONGODB_URI`, `GROQ_API_KEY`, `GROQ_MODEL`, `CLIENT_URL` (Netlify URL), `NODE_ENV=production`

### Frontend — Netlify
- Base Directory: `budgetyatra-ai-travel-planner/client`
- Build Command: `npm run build`
- Publish Directory: `dist`
- SPA Fallback: Configured in both `public/_redirects` and `netlify.toml`
- Environment Variable: `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`
