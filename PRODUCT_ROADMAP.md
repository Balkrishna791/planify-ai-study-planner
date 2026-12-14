# Planify product roadmap

## Mission and first market

Planify helps Indian college students turn a syllabus and exam dates into a
realistic daily study plan, then return each day to complete and revise it.

For the first beta, we serve one narrow market well: undergraduate students
preparing for semester exams. We will not claim that Planify guarantees marks,
replaces teachers, or gives academic advice. The product earns trust by saving
planning time and helping students follow through.

## Operating principles

1. **Student outcome before feature count.** A feature is valuable only if it
   helps a student create a plan, complete work, or return to revise.
2. **Evidence before payment.** Do not add paid plans until beta students use
   the core workflow repeatedly and tell us what they would pay to keep.
3. **Privacy is product quality.** Collect the minimum data, keep AI keys on
   the server, ask before analytics, and let students export or delete data.
4. **Every change must be testable.** A change needs an owner, acceptance
   criteria, automated checks where practical, and a rollback path.
5. **No invented success metrics.** Record real usage and feedback; never
   present estimates as student results.

## North-star and guardrail metrics

| Metric | Definition | Beta target |
| --- | --- | --- |
| Activated student | Registers, creates a plan, and completes one task within 24 hours | Measure baseline first |
| Week-1 retention | Activated students who return on days 4–7 | Improve each weekly cohort |
| Plan completion | Completed planned tasks / scheduled tasks | Improve without overloading schedules |
| Feedback response rate | Students who answer a short in-product prompt | At least 20 beta responses before pricing |
| Reliability | Successful health checks and plan-generation requests | No known critical issue before outreach |

The first three are product metrics. The fourth makes qualitative learning
possible. Reliability and privacy are release gates, not optional features.

## Delivery sequence

### Phase 0 — release foundation (now)

- Keep one production URL and one managed PostgreSQL database; never use
  SQLite for public traffic.
- Add continuous integration for backend tests, frontend tests, the real
  PostgreSQL path, and a booted production Docker image checked through
  `/health`.
- Use a launch checklist: health endpoint, registration/login, first plan,
  progress update, mobile browser, account export/deletion, and an incognito
  smoke test.
- Keep production secrets only in the hosting dashboard.

**Exit condition:** the app deploys reproducibly and every code change is
checked automatically.

### Phase 1 — closed beta with 20 students

- Recruit 20 students from one college/course community. Give each a short
  onboarding script and a direct feedback route.
- Watch the activation funnel: landing page → registration → first subject →
  generated plan → first completed task → return visit.
- Interview at least five students. Ask what made planning difficult, whether
  the plan felt realistic, and what would make them return tomorrow.
- Fix the three most repeated problems before adding broad new capabilities.

**Exit condition:** students independently create plans and a meaningful group
returns during the week. If not, fix onboarding and plan usefulness first.

### Phase 2 — retention loop

- Improve reminders, revisions, task completion, and recovery after a missed
  day based on beta evidence.
- Add only privacy-respecting events needed to measure activation, plan
  generation, completion, and week-one return.
- Publish clear support and feedback expectations; review feedback weekly.

**Exit condition:** repeat use is visible across at least two weekly cohorts,
and students can clearly describe the recurring value.

### Phase 3 — revenue validation

- Ask engaged beta students which time-saving capability they would pay for.
- Test one simple offer, such as a low-cost monthly Pro plan with clear limits;
  do not lock basic planning or already-created study data behind payment.
- Use a payment provider only after terms, refunds, support contact, privacy,
  and operational backup/export procedures are reviewed for the launch region.
- Measure conversion, refund reasons, and retention. Stop or change an offer
  that does not deliver ongoing value.

**Exit condition:** real users voluntarily pay and retain, with support and
data-handling processes able to serve them responsibly.

## Weekly operating rhythm

| Day | Work |
| --- | --- |
| Monday | Review cohort metrics, feedback, defects, and the single weekly outcome |
| Tuesday–Thursday | Build and test the smallest change that advances that outcome |
| Friday | Release, test production, and document results/rollbacks |
| Weekend | Student outreach, onboarding calls, and feedback interviews |

## Current priorities

1. Keep CI green locally and in GitHub, including the real PostgreSQL
   production-path test and the production-container smoke test.
2. Add a visible feedback/report-problem flow that sends actionable context,
   not private study content by default.
3. Establish a real beta dashboard for activation, plan generation, completion,
   and weekly return with consent respected.
4. Deploy and complete the launch checklist before any public promotion.
5. Recruit the first 20 students, then prioritize only the recurring pain they report.

## Explicitly deferred

Payments, paid tiers, complex enterprise analytics, large marketing spend,
unbounded AI usage, and multi-college expansion are deferred until the closed
beta demonstrates repeated student value.
