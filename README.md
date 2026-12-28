# Harbourline Admissions — Admissions interviews

An interactive front-end mockup of the admissions interview system of **Harbourline University**, a fictional university. All names, places and data are invented. There is no backend: everything runs on static mock data in `src/data/`, and edits reset on reload.

## Screens

- **Team lead home** — charts of the day's state, the table of today's applicants and the table of interviewers, assigning an applicant to an interviewer (with a system recommendation and bulk assignment), and approving handling-time overruns.
- **Resources** — notices, my team, and the team board: tasks per interviewer per day, over a range of one week to two months.
- **Interviewer page** — status, load, today's applicants, a monthly board, sending an interviewer to cover at another campus, and editing accreditations.
- **Team lead inquiry** — an interviewer stops an interview and sends it to inquiry, and the team lead decides: approved, waived or deferred.
- **Interviewer home** — my applicants today by stage, and daily progress.
- **Interview task** — four steps: briefing (everything known about the applicant), interview (simulated recording), data verification (schools and Year 12 results) and summary (answers by chapter, team lead comments and approval).
- **Applicant search** (`#candidates`) — search, recently viewed and favourites, and the applicant profile.

The mockup has no login: the settings cog in the top bar switches the role (Interviewer or Team lead), the display (Tablet or Desktop) and the data state (with data or empty states).

## Stack

Vue 3, JavaScript, Vite, ECharts. There is no router: page state is held in the app, and the applicant search also opens from a hash link, so it works on GitHub Pages.

```sh
npm install
npm run dev     # local dev server
npm run build   # production build
```

Deployed to GitHub Pages by `.github/workflows/deploy.yml` under `/harbourline-admissions-interviews/`.
