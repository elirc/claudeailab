# AI Coding Lab

A personal experiment tracker and skill progression system for evaluating AI-assisted coding tools, workflows, and techniques. Treat each tool, skill, or workflow as a scientific experiment with structured inputs, measurable outcomes, and a running journal — so nothing dissolves into noise over time.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Features](#features)
  - [Dashboard](#dashboard)
  - [Experiments](#experiments)
  - [Experiment Detail](#experiment-detail)
  - [Skill Map](#skill-map)
  - [Experiment Queue](#experiment-queue)
  - [Insights & Analytics](#insights--analytics)
  - [Webhook API](#webhook-api)
- [Data Model](#data-model)
- [API Reference](#api-reference)
- [User Flows](#user-flows)
- [Project Structure](#project-structure)
- [Configuration](#configuration)

---

## Overview

If you use AI coding tools like Claude Code, Cursor, Copilot, Aider, or ChatGPT, you've probably noticed it's hard to track what actually works. Which tool is best for which task? Which prompting techniques consistently produce better output? How are your skills improving over time?

AI Coding Lab solves this by giving you a structured system to:

- **Track experiments** — each test of a tool/workflow/technique is an "experiment" with a hypothesis, journal, and scored outcome
- **Score results** — rate each experiment across 6 dimensions (code quality, speed, correctness, autonomy, architecture, learning value)
- **Maintain journals** — log observations, insights, problems, breakthroughs, and decisions as you work
- **Visualize skill progression** — see your proficiency grow across skill areas based on real experiment data
- **Manage a backlog** — prioritize what to try next based on skill gaps
- **Compare tools** — see side-by-side analytics across different AI tools and techniques

---

## Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Framework | Next.js 16 (App Router) | Full-stack React with API routes |
| Database | SQLite via Drizzle ORM | Zero-config, file-based, fast iteration |
| Styling | TailwindCSS v4 | Utility-first, dark mode by default |
| Charts | Recharts | Radar charts, bar charts, line charts |
| UI Components | Custom shadcn-style | Hand-written dark-themed components |
| Notifications | Sonner | Toast notifications |

Single deployable, no external database dependency, file-based persistence. Perfect for a personal tool.

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/elirc/ailab.git
cd ailab

# Install dependencies
npm install

# Initialize the database with seed data
npx tsx src/db/seed.ts

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Seed Data

On first run, the seed script creates:

- **8 default skill nodes**: Prompt Engineering, Custom Instructions, MCP Servers, Agentic Workflows, Code Generation, Debugging with AI, AI-Assisted Architecture, Tool Orchestration
- **1 completed example experiment** ("Claude Code + CLAUDE.md for API scaffolding") with full evaluations and journal entries
- **2 queue items** ready to start

---

## Features

### Dashboard

The landing page gives you an at-a-glance view of your entire experiment ecosystem.

**Stats Row** — Four summary cards showing:
- Total experiments created
- Currently active experiments
- Completed experiments
- Skills being tracked

**Active Experiments** (left column, 2/3 width) — List of all experiments with status "active", showing:
- Experiment title (links to detail page)
- Tool badge (color-coded per tool: Claude Code = orange, Cursor = purple, Copilot = sky blue, Aider = emerald, ChatGPT = teal)
- Skill category label
- **Staleness warning**: days since last journal entry — green if recent, yellow if >3 days, red if >7 days. Helps you notice experiments that are going stale.

**Recent Activity** (left column) — The 10 most recent journal entries across all experiments, showing:
- Entry type badge (color-coded: observation = gray, insight = blue, problem = red, breakthrough = green, decision = purple)
- Entry content
- Which experiment it belongs to
- Relative timestamp ("2h ago", "3d ago")

**Skill Overview** (right column, 1/3 width) — Compact list of all skill nodes with:
- Skill name
- Proficiency bar (1-5 scale) — red if <2, yellow if 2-3, green if >3
- "Untested" label for skills with no completed experiments

**Up Next** (right column) — Top 5 queue items by priority with a "Start" button that instantly converts the queue item into an active experiment.

**Quick Actions** — "+ New Experiment" button opens a dialog to create experiments without leaving the dashboard.

---

### Experiments

The experiments list page (`/experiments`) is the central hub for managing all your experiments.

**Search & Filters** — Filter experiments by:
- **Text search**: matches against experiment titles
- **Status**: planned, active, completed, archived
- **Tool**: dynamically populated from your experiments (Claude Code, Cursor, etc.)

**Experiment Cards** — Grid layout showing each experiment with:
- Title
- Hypothesis preview (truncated)
- Status badge (planned = slate, active = blue, completed = green, archived = gray)
- Tool badge (color-coded)
- Skill badge
- Tags as small badges
- Creation date

**Create Experiment** — The "New Experiment" dialog collects:
- **Title** (required) — descriptive name like "Claude Code + MCP for database queries"
- **Hypothesis** — what you expect to happen
- **Tool** — which AI tool you're testing (with autocomplete suggestions)
- **Skill** — which skill area this develops
- **Tags** — comma-separated for flexible categorization
- **Initial Status** — start as "planned" (test later) or "active" (start now)

---

### Experiment Detail

The detail page (`/experiments/[id]`) is where you spend most of your time during an active experiment. It has three tabs:

#### Evaluations Tab

**Radar Chart** — A 6-axis radar chart (via Recharts) visualizing your scores across all dimensions:
- Code Quality — How clean/maintainable was the output?
- Speed — How fast from idea to working code?
- Correctness — Did it work on first try? How many iterations?
- Autonomy — How much hand-holding was needed?
- Architecture — Were the structural decisions sound?
- Learning Value — How much did you learn?

**Dimension Scoring** — For each of the 6 dimensions:
- Visual 1-5 score buttons (highlighted in blue up to current score)
- Notes field for context about why you gave that score
- "Save All" button to persist all scores at once
- Scores are upserted — updating a dimension overwrites the previous score

#### Journal Tab

The heart of each experiment. A running log of everything you observe.

**Add Entry Form** — At the top of the tab:
- Text area for content
- Type dropdown: observation, insight, problem, breakthrough, decision
- Submit button

**Entry Types** (color-coded badges):
- **Observation** (gray) — neutral notes about what happened
- **Insight** (blue) — "aha moments" and realizations
- **Problem** (red) — issues, bugs, friction points
- **Breakthrough** (green) — significant positive discoveries
- **Decision** (purple) — choices made and their rationale

**Entry List** — Reverse-chronological, each showing type badge, content, and relative timestamp.

#### Details Tab

Editable metadata for the experiment:
- **Hypothesis** — textarea, editable anytime
- **Outcome** — textarea, typically filled on completion
- **Tool** and **Skill** — editable text fields
- **Tags** — comma-separated, editable
- **Timestamps** — created, started, completed (auto-set on status transitions)
- **Status Control** — dropdown to change status (planned -> active -> completed -> archived)
- **Danger Zone** — Archive button (soft-delete, sets status to "archived")

**Status Transitions** — When you change status:
- `planned -> active`: automatically sets `startedAt` timestamp
- `active -> completed`: automatically sets `completedAt` timestamp
- Any status -> `archived`: soft-deletes the experiment

---

### Skill Map

The skill map page (`/skills`) tracks your proficiency across different AI coding skill areas.

**Grouped Layout** — Skills are grouped by category:
- **Tools**: MCP Servers, Tool Orchestration
- **Techniques**: Prompt Engineering, Custom Instructions, Code Generation, Debugging with AI
- **Patterns**: Agentic Workflows, AI-Assisted Architecture

**Skill Cards** — Each card shows:
- Skill name
- Category badge
- **Proficiency bar** (computed automatically from experiment evaluations):
  - Average score across all evaluation dimensions for completed experiments matching this skill
  - Color-coded: red (<2), yellow (2-3), green (>3)
  - Shows "untested" if no completed experiments
- **Confidence indicator** — number of completed experiments backing the score (more experiments = higher confidence)

**Expandable Detail** — Click any skill card to expand it and see:
- Linked experiments (all experiments tagged with this skill)
- Status of each linked experiment
- Delete skill button

**Add Skill** — Dialog to create new skill nodes with name and category.

**How Proficiency is Computed**:
```
proficiency = AVG(all evaluation scores WHERE experiment.skill = skill.name AND experiment.status = 'completed')
confidence = COUNT(completed experiments WHERE experiment.skill = skill.name)
```

---

### Experiment Queue

The queue page (`/queue`) is your prioritized backlog of experiments to try next.

**Priority Ordering** — Items are displayed in priority order (1 = highest). Each item shows:
- Priority number (large, prominent)
- Title
- Rationale (why this experiment matters)
- Linked skill badge (if associated with a skill node)

**Actions per Item**:
- **Start** — Converts the queue item into a new active experiment. Sets status to "active", copies title and rationale (as hypothesis), links the skill, sets `startedAt`, and removes from queue. Redirects you to the new experiment's detail page.
- **Move Up/Down** — Adjust priority with arrow buttons
- **Delete** — Remove from queue

**Add to Queue Form** — At the bottom of the page:
- Title (required)
- Rationale (why this matters / what skill gap it fills)
- Linked Skill (dropdown of existing skill nodes)
- Priority number (1 = highest)

---

### Insights & Analytics

The insights page (`/insights`) provides aggregate analytics across all your completed experiments.

**Score by Tool** — Grouped bar chart showing average scores per dimension for each AI tool. Quickly see which tool excels at what: maybe Claude Code scores highest on autonomy while Cursor wins on speed.

**Score by Skill** — Same grouped bar chart but organized by skill area. See where you're performing best and where there's room for improvement.

**Progress Over Time** — Line chart plotting average evaluation score by month. Track whether your overall effectiveness with AI tools is improving over time.

**Tool Comparison** — Select any two tools from dropdowns and see their radar charts overlaid. Direct visual comparison of how Claude Code stacks up against Cursor across all 6 dimensions.

**Most Effective** — Top 3 experiments by average score. Green-highlighted cards showing your best work.

**Least Effective** — Bottom 3 experiments by average score. Red-highlighted cards showing where things didn't work well — equally valuable for learning.

---

### Webhook API

The webhook endpoint (`POST /api/log`) allows external tools (like Obsidian, Claudesidian, or any automation) to log observations to experiments.

**With Experiment ID**:
```bash
curl -X POST http://localhost:3000/api/log \
  -H "Content-Type: application/json" \
  -d '{"content": "The auto-commit feature speeds up iteration", "experimentId": "abc-123", "type": "insight"}'
```

**Without Experiment ID** (fuzzy matching):
```bash
curl -X POST http://localhost:3000/api/log \
  -H "Content-Type: application/json" \
  -d '{"content": "Claude Code CLAUDE.md approach works great for API scaffolding"}'
```

When no `experimentId` is provided, the webhook:
1. Finds all active experiments
2. Splits the content into words (>3 chars)
3. Compares against each experiment's title and tags
4. Assigns the log to the experiment with the most keyword overlap
5. Returns an error with active experiments list if no match is found

---

## Data Model

### Experiments
The core entity. Each represents a single test of a tool, workflow, or technique.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| title | text | e.g. "Claude Code + custom CLAUDE.md for API scaffolding" |
| hypothesis | text | What you expect to happen |
| tool | text | The AI tool being tested |
| skill | text | The skill category being developed |
| status | enum | planned / active / completed / archived |
| tags | JSON | Flexible categorization |
| outcome | text | What actually happened (filled on completion) |
| startedAt | timestamp | When experiment began |
| completedAt | timestamp | When experiment ended |
| createdAt | timestamp | Auto-generated |

### Evaluations
Scores attached to completed experiments. Multiple dimensions per experiment.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| experimentId | UUID | FK to Experiments |
| dimension | text | What's being measured |
| score | integer | 1-5 scale |
| notes | text | Context for the score |
| createdAt | timestamp | Auto-generated |

**Default Dimensions**: code_quality, speed, correctness, autonomy, architecture, learning_value

### Log Entries
Running journal for each experiment.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| experimentId | UUID | FK to Experiments |
| content | text | Freeform observation, note, or insight |
| type | enum | observation, insight, problem, breakthrough, decision |
| createdAt | timestamp | Auto-generated |

### Skill Nodes
Represents areas on the skill map. Proficiency and confidence are computed from linked experiments, not stored.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| name | text | e.g. "Prompt Engineering" |
| category | text | tools, techniques, or patterns |
| parentId | UUID? | FK to SkillNodes (for hierarchy) |
| createdAt | timestamp | Auto-generated |

### Experiment Queue
Backlog of planned experiments, prioritized by skill gaps.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| title | text | What to test |
| rationale | text | Why this matters |
| skillNodeId | UUID? | FK to SkillNodes |
| priority | integer | 1 = highest |
| createdAt | timestamp | Auto-generated |

---

## API Reference

All endpoints return JSON. Base URL: `http://localhost:3000`

### Experiments

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/experiments` | List all. Query params: `?status=active&tool=cursor&skill=prompt-engineering&search=keyword` |
| `POST` | `/api/experiments` | Create experiment. Body: `{ title, hypothesis?, tool?, skill?, status?, tags? }` |
| `GET` | `/api/experiments/[id]` | Get experiment with evaluations and log entries |
| `PATCH` | `/api/experiments/[id]` | Update fields. Handles status transitions automatically |
| `DELETE` | `/api/experiments/[id]` | Soft delete (archives the experiment) |

### Evaluations

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/experiments/[id]/evaluations` | List evaluations for experiment |
| `POST` | `/api/experiments/[id]/evaluations` | Create evaluation: `{ dimension, score, notes? }` |
| `PUT` | `/api/experiments/[id]/evaluations` | Upsert: updates existing dimension score or creates new |

### Log Entries

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/experiments/[id]/logs` | List log entries, newest first |
| `POST` | `/api/experiments/[id]/logs` | Add log entry: `{ content, type? }` |

### Skills

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/skills` | List all with computed proficiency and confidence |
| `POST` | `/api/skills` | Create: `{ name, category?, parentId? }` |
| `PATCH` | `/api/skills/[id]` | Update skill |
| `DELETE` | `/api/skills/[id]` | Delete skill |

### Queue

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/queue` | List ordered by priority |
| `POST` | `/api/queue` | Create: `{ title, rationale?, skillNodeId?, priority? }` |
| `PATCH` | `/api/queue/[id]` | Update (including priority) |
| `DELETE` | `/api/queue/[id]` | Delete |
| `POST` | `/api/queue/[id]/start` | Convert to active experiment |

### Webhook

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/log` | Log entry with optional fuzzy matching: `{ content, experimentId?, type? }` |

---

## User Flows

### Flow 1: Running a Complete Experiment

1. **Create** — Click "+ New Experiment" on the dashboard or experiments page. Fill in title, hypothesis, tool, skill. Set status to "active".
2. **Work** — Use the AI tool for your coding task. Keep the experiment detail page open.
3. **Journal** — As you work, log observations, insights, problems, and breakthroughs in the Journal tab. These are timestamped automatically.
4. **Score** — When done, go to the Evaluations tab. Rate each of the 6 dimensions from 1-5 with notes explaining your reasoning.
5. **Complete** — Switch status to "completed" in the header dropdown. Fill in the Outcome field in the Details tab.
6. **Review** — Check the Insights page to see how this experiment compares to others.

### Flow 2: Queue-Driven Experimentation

1. **Identify Gaps** — Check the Skill Map for skills with low proficiency or "untested" status.
2. **Queue** — Go to the Queue page and add experiments that would develop those skills. Set priorities.
3. **Start** — Click "Start" on the highest-priority queue item. It automatically creates an active experiment.
4. **Execute** — Follow the experiment flow above.
5. **Repeat** — After completion, check the queue for the next item.

### Flow 3: Quick Observation Logging

1. While working, hit the webhook endpoint from your terminal:
   ```bash
   curl -X POST http://localhost:3000/api/log \
     -d '{"content": "Discovered that adding examples to CLAUDE.md improves output quality by ~30%", "type": "insight"}'
   ```
2. The system fuzzy-matches to your active experiment and logs the entry.
3. Review all entries later on the experiment's Journal tab.

### Flow 4: Tool Comparison

1. Run experiments with different tools for similar tasks (e.g., "API scaffolding with Claude Code" and "API scaffolding with Cursor").
2. Score both experiments across all dimensions.
3. Go to Insights and use the Tool Comparison section.
4. Select both tools from the dropdowns.
5. See overlaid radar charts showing exactly where each tool excels.

### Flow 5: Tracking Skill Progression

1. Complete multiple experiments for the same skill area (e.g., several "Prompt Engineering" experiments).
2. Check the Skill Map — proficiency is automatically computed from your evaluation scores.
3. Check Insights and the Progress Over Time chart to see your overall trend.
4. As you complete more experiments, confidence increases and proficiency scores become more reliable.

---

## Project Structure

```
src/
  app/
    layout.tsx              # Root layout with sidebar navigation
    page.tsx                # Dashboard
    globals.css             # TailwindCSS v4 + dark theme
    experiments/
      page.tsx              # Experiments list with filters
      [id]/
        page.tsx            # Experiment detail (evaluations, journal, details)
    skills/
      page.tsx              # Skill map visualization
    queue/
      page.tsx              # Queue management
    insights/
      page.tsx              # Analytics and charts
    api/
      experiments/
        route.ts            # GET (list + filter), POST (create)
        [id]/
          route.ts          # GET (detail), PATCH (update), DELETE (archive)
          evaluations/
            route.ts        # GET, POST, PUT (upsert)
          logs/
            route.ts        # GET, POST
      skills/
        route.ts            # GET (with computed proficiency), POST
        [id]/
          route.ts          # PATCH, DELETE
      queue/
        route.ts            # GET, POST
        [id]/
          route.ts          # PATCH, DELETE
          start/
            route.ts        # POST (convert to experiment)
      log/
        route.ts            # POST (webhook with fuzzy matching)
  components/
    sidebar.tsx             # Fixed sidebar navigation
    status-badge.tsx        # Color-coded status badges
    tool-badge.tsx          # Color-coded tool badges
    log-entry.tsx           # Journal entry display component
    evaluation-radar.tsx    # Recharts radar chart wrapper
    experiment-card.tsx     # Experiment card for lists
    skill-card.tsx          # Skill node card with proficiency bar
    queue-item.tsx          # Queue item display
    new-experiment-dialog.tsx  # Create experiment modal
    new-log-dialog.tsx      # Add log entry modal
    toaster.tsx             # Toast notification system
    ui/
      button.tsx            # Styled button component
      card.tsx              # Card container components
      badge.tsx             # Badge component
      input.tsx             # Styled input
      textarea.tsx          # Styled textarea
      select.tsx            # Styled select dropdown
      dialog.tsx            # Modal dialog
      tabs.tsx              # Tab navigation
  db/
    schema.ts               # Drizzle ORM table definitions + relations
    index.ts                # Database connection (SQLite + WAL mode)
    seed.ts                 # Database seeding script
  lib/
    constants.ts            # Default dimensions, status options, colors
    utils.ts                # cn(), formatDate(), formatRelativeTime(), daysSince()
data/
  lab.db                    # SQLite database file (gitignored)
drizzle.config.ts           # Drizzle Kit configuration
```

---

## Configuration

### Database Location

The SQLite database is stored at `./data/lab.db`. This directory is gitignored. The database is created automatically on first run.

### Drizzle ORM

Schema management commands:

```bash
# Generate migrations from schema changes
npm run db:generate

# Push schema directly to database
npm run db:push

# Re-seed the database
npm run db:seed
```

### Default Evaluation Dimensions

Defined in `src/lib/constants.ts`. The 6 default dimensions are:

1. **Code Quality** — How clean/maintainable was the output?
2. **Speed** — How fast from idea to working code?
3. **Correctness** — Did it work on first try?
4. **Autonomy** — How much hand-holding was needed?
5. **Architecture** — Were the structural decisions sound?
6. **Learning Value** — How much did you learn?

### Tool Colors

Each AI tool gets a consistent color throughout the UI:

| Tool | Color |
|------|-------|
| Claude Code | Orange |
| Cursor | Purple |
| Copilot | Sky Blue |
| Aider | Emerald |
| ChatGPT | Teal |
| Other | Gray |

---

## License

MIT
