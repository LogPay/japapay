# AfriPay Freelance - Drips Wave Issue Creation Script
# Run: .\scripts\create-issues.ps1
# Requires: gh CLI authenticated (gh auth login)

$repo = "rahmanabimbs/japapay"

Write-Host "Creating Drips Wave GitHub Issues for $repo..." -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

# ─────────────────────────────────────────────
# BEGINNER ISSUES
# ─────────────────────────────────────────────

Write-Host "`n[1/15] Creating: Fix TypeScript any types in auth module..." -ForegroundColor Yellow
gh issue create --repo $repo `
  --title "[Backend] Remove TypeScript ``any`` types in auth module" `
  --label "bug,drips-wave,good first issue,difficulty: beginner,typescript" `
  --body @"
## Description
The auth module currently has TypeScript ``any`` types that bypass type safety.
These should be replaced with proper types to improve code quality.

## Task
Review ``backend/src/auth/`` and:
- [ ] Find all instances of ``any`` type
- [ ] Replace with specific types or generics
- [ ] Update related imports and exports
- [ ] Add JSDoc types where needed
- [ ] Verify TypeScript compiler is happy: ``npm run build``

## Files to Check
- ``auth/auth.controller.ts``
- ``auth/auth.service.ts``
- ``auth/strategies/jwt.strategy.ts``
- ``auth/guards/jwt-auth.guard.ts``

## Acceptance Criteria
- [ ] No ``any`` types remain in auth module
- [ ] TypeScript strict mode still passes
- [ ] Tests still pass
- [ ] Code compiles without warnings

## How to Get Started
1. Read [CONTRIBUTING.md](CONTRIBUTING.md)
2. Clone the repo and set up locally
3. Look for ``any`` with: ``grep -r "any" backend/src/auth/``
4. Replace with proper types
5. Test with ``npm run build && npm test``
6. Submit PR

## Resources
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [NestJS Type Safety](https://docs.nestjs.com)

## ⚡ Drips Wave Reward
- **Effort**: 2-3 hours
- **Reward**: 50-75 XLM
- **Difficulty**: 🟢 Beginner
"@

Write-Host "[2/15] Creating: Add JSDoc comments to users service..." -ForegroundColor Yellow
gh issue create --repo $repo `
  --title "[Backend] Add JSDoc comments to users service methods" `
  --label "documentation,drips-wave,good first issue,difficulty: beginner" `
  --body @"
## Description
The users service is missing JSDoc documentation. Adding comprehensive
JSDoc comments will improve code clarity and IDE autocomplete.

## Task
Review ``backend/src/users/users.service.ts`` and:
- [ ] Add JSDoc for each public method
- [ ] Include @param descriptions
- [ ] Include @returns descriptions
- [ ] Add @throws for error cases
- [ ] Add @example for complex methods

## Example Format
``````typescript
/**
 * Finds a user by email address
 *
 * @param email - The user's email address
 * @returns The user object, or null if not found
 * @throws {BadRequestException} If email is invalid
 *
 * @example
 * const user = await usersService.findByEmail('user@example.com');
 */
findByEmail(email: string): Promise<User | null>
``````

## Acceptance Criteria
- [ ] All public methods have JSDoc
- [ ] All parameters are documented
- [ ] Return types are described
- [ ] At least 2 methods have examples
- [ ] No TypeScript errors

## Resources
- [TypeScript JSDoc Guide](https://www.typescriptlang.org/docs/handbook/jsdoc-supported-types.html)
- [JSDoc Best Practices](https://jsdoc.app)

## ⚡ Drips Wave Reward
- **Effort**: 1-2 hours
- **Reward**: 50-75 XLM
- **Difficulty**: 🟢 Beginner
"@

Write-Host "[3/15] Creating: Create README for backend auth module..." -ForegroundColor Yellow
gh issue create --repo $repo `
  --title "[Documentation] Create README for auth module" `
  --label "documentation,drips-wave,good first issue,difficulty: beginner" `
  --body @"
## Description
The backend auth module lacks documentation. Create a comprehensive README
explaining the authentication flow, guards, and decorators.

## Task
Create ``backend/src/auth/README.md`` with:
- [ ] Architecture overview
- [ ] Authentication flow diagram
- [ ] Guard usage (JWT, Roles)
- [ ] Decorator examples (@Public, @Roles)
- [ ] Strategy configuration
- [ ] Testing examples

## Template Structure
1. Overview
2. Architecture
3. Key Components
4. Usage Examples
5. Configuration
6. Testing

## Acceptance Criteria
- [ ] README is comprehensive and clear
- [ ] Includes at least 3 code examples
- [ ] Follows markdown best practices
- [ ] References key files
- [ ] No typos or formatting errors

## Resources
- [Passport.js Docs](http://www.passportjs.org/)
- [NestJS Auth Documentation](https://docs.nestjs.com/security/authentication)

## ⚡ Drips Wave Reward
- **Effort**: 1-2 hours
- **Reward**: 50-75 XLM
- **Difficulty**: 🟢 Beginner
"@

Write-Host "[4/15] Creating: Fix typos in README..." -ForegroundColor Yellow
gh issue create --repo $repo `
  --title "[Documentation] Fix typos and improve clarity in README" `
  --label "documentation,drips-wave,good first issue,difficulty: beginner" `
  --body @"
## Description
Some README sections can be improved for clarity, grammar, and formatting.
This is a great entry point for new contributors.

## Task
Review ``README.md`` and:
- [ ] Fix spelling errors
- [ ] Clarify vague sections
- [ ] Improve code examples
- [ ] Fix markdown formatting
- [ ] Update broken links
- [ ] Enhance navigation with a table of contents

## Acceptance Criteria
- [ ] No typos remain
- [ ] All links work
- [ ] Markdown renders correctly on GitHub
- [ ] Code examples are accurate
- [ ] Grammar and tone are consistent

## ⚡ Drips Wave Reward
- **Effort**: 1-2 hours
- **Reward**: 50-75 XLM
- **Difficulty**: 🟢 Beginner
"@

Write-Host "[5/15] Creating: Add error handling tests for payments service..." -ForegroundColor Yellow
gh issue create --repo $repo `
  --title "[Testing] Add error handling tests for payments service" `
  --label "test,drips-wave,good first issue,difficulty: beginner" `
  --body @"
## Description
The payments service tests are missing error handling cases.
Add test cases for failure scenarios and edge cases.

## Task
Create/update ``backend/src/payments/payments.service.spec.ts`` to test:
- [ ] Invalid payment amounts
- [ ] Missing wallet addresses
- [ ] Stellar API timeouts
- [ ] Transaction verification failures
- [ ] Escrow release errors

## Acceptance Criteria
- [ ] At least 5 new error test cases
- [ ] Tests are well-documented
- [ ] Test coverage increases
- [ ] All tests pass
- [ ] No console errors

## Example Test
``````typescript
describe('PaymentsService - Error Handling', () => {
  it('should throw error for invalid amount', async () => {
    await expect(
      service.processPayment({ amount: -100, walletAddress: '...' })
    ).rejects.toThrow(BadRequestException);
  });
});
``````

## ⚡ Drips Wave Reward
- **Effort**: 2-3 hours
- **Reward**: 75-100 XLM
- **Difficulty**: 🟢 Beginner
"@

Write-Host "[6/15] Creating: Document ESLint rules..." -ForegroundColor Yellow
gh issue create --repo $repo `
  --title "[Documentation] Document ESLint rules and configurations" `
  --label "documentation,drips-wave,difficulty: beginner" `
  --body @"
## Description
Document the ESLint configuration so developers understand the code style rules
and can set up their IDE correctly from the start.

## Task
Create documentation explaining:
- [ ] ESLint configuration purpose
- [ ] Key rules and why they exist
- [ ] How to fix common linting errors
- [ ] IDE integration tips (VSCode, WebStorm)
- [ ] Pre-commit hooks setup

## Files
- ``backend/eslint.config.mjs``
- ``frontend/eslint.config.js``

## Acceptance Criteria
- [ ] Clear, comprehensive documentation
- [ ] Includes examples of violations and fixes
- [ ] Shows how to fix common issues
- [ ] Easy for new developers to understand

## ⚡ Drips Wave Reward
- **Effort**: 1-2 hours
- **Reward**: 50-75 XLM
- **Difficulty**: 🟢 Beginner
"@

# ─────────────────────────────────────────────
# INTERMEDIATE ISSUES
# ─────────────────────────────────────────────

Write-Host "[7/15] Creating: Implement structured error logging..." -ForegroundColor Yellow
gh issue create --repo $repo `
  --title "[Backend] Implement structured error logging across services" `
  --label "enhancement,drips-wave,difficulty: intermediate,observability" `
  --body @"
## Description
Implement structured logging for error tracking and debugging.
Errors should include context, stack traces, and relevant metadata.

## Task
- [ ] Create a centralized logging service
- [ ] Add error logging to all service methods
- [ ] Include request/user context in log entries
- [ ] Log at appropriate levels (debug, info, warn, error)
- [ ] Format logs for parsing by monitoring tools
- [ ] Add environment-based log levels

## Implementation Areas
- Auth service errors
- Payment processing failures
- Database query errors
- Stellar API errors
- WebSocket failures

## Acceptance Criteria
- [ ] All critical errors are logged
- [ ] Logs include useful context
- [ ] No sensitive data (passwords, secrets) in logs
- [ ] Tests verify logging occurs
- [ ] Logs are machine-readable (JSON format)

## Resources
- [NestJS Logger](https://docs.nestjs.com/techniques/logging)
- [Structured Logging Best Practices](https://www.loggly.com/use-cases/structured-logging/)

## ⚡ Drips Wave Reward
- **Effort**: 4-6 hours
- **Reward**: 150-200 XLM
- **Difficulty**: 🟡 Intermediate
"@

Write-Host "[8/15] Creating: Add rate limiting to API endpoints..." -ForegroundColor Yellow
gh issue create --repo $repo `
  --title "[Backend] Add rate limiting to API endpoints" `
  --label "security,drips-wave,difficulty: intermediate" `
  --body @"
## Description
Implement rate limiting to prevent abuse and DoS attacks.
Rate limits should be applied to authentication and payment endpoints.

## Task
- [ ] Install rate limiting middleware (``@nestjs/throttler``)
- [ ] Configure rate limits per endpoint
- [ ] Add different limits for authenticated vs public routes
- [ ] Log rate limit violations
- [ ] Return appropriate HTTP 429 responses with Retry-After header
- [ ] Add tests for rate limit behavior

## Endpoints to Protect
| Endpoint | Limit |
|---|---|
| POST /auth/login | 5 per minute per IP |
| POST /auth/register | 2 per minute per IP |
| POST /payments | 10 per minute per user |
| POST /invoices | 30 per minute per user |

## Acceptance Criteria
- [ ] Rate limiting works correctly
- [ ] Tests verify limit enforcement
- [ ] Clear error messages for clients (429 + message)
- [ ] Limits are configurable via environment variables
- [ ] Metrics/monitoring integrated

## ⚡ Drips Wave Reward
- **Effort**: 3-5 hours
- **Reward**: 150-200 XLM
- **Difficulty**: 🟡 Intermediate
"@

Write-Host "[9/15] Creating: Implement toast notification system..." -ForegroundColor Yellow
gh issue create --repo $repo `
  --title "[Frontend] Implement global toast notification system" `
  --label "enhancement,drips-wave,difficulty: intermediate,ui" `
  --body @"
## Description
Create a reusable toast notification system for success, error, and info messages.
Should support auto-dismiss and action buttons, used globally across the app.

## Task
- [ ] Create ``NotificationContext`` for global state
- [ ] Implement ``Toast`` component (success/error/info/warning variants)
- [ ] Support auto-dismiss timers
- [ ] Add action buttons (e.g., "Retry", "Dismiss")
- [ ] Replace all ``alert()`` calls with toast notifications
- [ ] Add smooth enter/exit animations

## Usage Example
``````typescript
const { notify } = useNotification();

notify.success('Payment sent successfully!');
notify.error('Payment failed', {
  action: { label: 'Retry', onClick: () => retryPayment() }
});
notify.info('Processing...', { duration: 3000 });
``````

## Acceptance Criteria
- [ ] Component works across all pages
- [ ] Auto-dismiss works correctly
- [ ] Accessible (ARIA labels, keyboard dismissable)
- [ ] Mobile responsive
- [ ] Animations are smooth
- [ ] Tests included

## ⚡ Drips Wave Reward
- **Effort**: 3-5 hours
- **Reward**: 150-200 XLM
- **Difficulty**: 🟡 Intermediate
"@

Write-Host "[10/15] Creating: Optimize database queries..." -ForegroundColor Yellow
gh issue create --repo $repo `
  --title "[Backend] Optimize slow database queries with Prisma" `
  --label "performance,drips-wave,difficulty: intermediate" `
  --body @"
## Description
Identify and optimize slow database queries. Add proper indexing
and query optimization to improve API response performance.

## Task
- [ ] Add query logging to identify slow queries (Prisma query events)
- [ ] Analyze queries in payments, invoices, and analytics modules
- [ ] Add database indices for frequently searched fields
- [ ] Eliminate N+1 query problems using ``include``/``select``
- [ ] Add pagination for large result sets
- [ ] Add performance benchmarks

## Areas to Focus
- Invoice list queries (filter by date, status)
- Payment history (user-specific queries)
- Analytics aggregations
- Message thread loading

## Acceptance Criteria
- [ ] Queries execute within acceptable times (<200ms)
- [ ] Proper indices exist in Prisma schema
- [ ] No N+1 problems remain
- [ ] Tests verify performance improvements
- [ ] Changes are documented

## Resources
- [Prisma Query Optimization](https://www.prisma.io/docs/orm/prisma-client/queries/performance)
- [Prisma Relation Queries](https://www.prisma.io/docs/orm/prisma-client/queries/relation-queries)

## ⚡ Drips Wave Reward
- **Effort**: 4-6 hours
- **Reward**: 200-250 XLM
- **Difficulty**: 🟡 Intermediate
"@

Write-Host "[11/15] Creating: Create comprehensive API documentation..." -ForegroundColor Yellow
gh issue create --repo $repo `
  --title "[Documentation] Create comprehensive API documentation with examples" `
  --label "documentation,drips-wave,difficulty: intermediate" `
  --body @"
## Description
Create comprehensive API documentation including all endpoints,
parameters, responses, and error codes. The project uses Swagger/OpenAPI via NestJS.

## Task
- [ ] Ensure all REST endpoints have Swagger decorators (``@ApiOperation``, ``@ApiResponse``)
- [ ] Add request/response schema examples (``@ApiBody``, ``@ApiProperty``)
- [ ] Document all error codes and their meanings
- [ ] Create authentication guide in Swagger
- [ ] Add pagination documentation
- [ ] Include rate limiting info

## Coverage Required
- Auth endpoints (login, register, refresh)
- Users endpoints (profile, update)
- Invoices endpoints (CRUD, PDF download)
- Payments endpoints (verify, escrow, sandbox)
- Messages endpoints (send, read)
- Analytics endpoints (dashboard data)
- **Stellar Channels endpoints** (``/stellar/channels``, ``/stellar/sandbox``)

## Acceptance Criteria
- [ ] All endpoints documented in Swagger UI (``/api/docs``)
- [ ] Request/response examples are accurate
- [ ] Error codes are explained
- [ ] Swagger UI is easy to navigate
- [ ] No missing endpoints

## ⚡ Drips Wave Reward
- **Effort**: 4-5 hours
- **Reward**: 150-200 XLM
- **Difficulty**: 🟡 Intermediate
"@

# ─────────────────────────────────────────────
# ADVANCED ISSUES
# ─────────────────────────────────────────────

Write-Host "[12/15] Creating: Implement Redis caching..." -ForegroundColor Yellow
gh issue create --repo $repo `
  --title "[Backend] Implement Redis caching for frequently accessed data" `
  --label "enhancement,drips-wave,difficulty: advanced,performance" `
  --body @"
## Description
Implement a comprehensive caching strategy using Redis to reduce
database load and improve API response times across the platform.

## Task
- [ ] Set up Redis integration in NestJS (``@nestjs/cache-manager``)
- [ ] Cache user profiles and settings (1 hour TTL)
- [ ] Cache dashboard metrics (5 minute TTL)
- [ ] Cache Stellar exchange rates (15 minute TTL)
- [ ] Implement cache invalidation on updates
- [ ] Add cache hit/miss metrics
- [ ] Write cache strategies documentation

## Caching Targets
| Data | TTL |
|---|---|
| User profiles | 1 hour |
| Dashboard analytics | 5 minutes |
| Stellar channel status | 30 seconds |
| Settings | 24 hours |

## Acceptance Criteria
- [ ] Redis integration working (docker-compose already includes Redis)
- [ ] Cache invalidation is correct (no stale data bugs)
- [ ] Performance improvements measurable
- [ ] Tests verify caching behavior (cache hit vs miss)
- [ ] Documentation added

## Resources
- [NestJS Caching](https://docs.nestjs.com/techniques/caching)
- [Redis Best Practices](https://redis.io/topics/introduction)

## ⚡ Drips Wave Reward
- **Effort**: 6-8 hours
- **Reward**: 300-400 XLM
- **Difficulty**: 🔴 Advanced
"@

Write-Host "[13/15] Creating: Improve mobile responsiveness..." -ForegroundColor Yellow
gh issue create --repo $repo `
  --title "[Frontend] Improve mobile responsiveness for all dashboards" `
  --label "enhancement,drips-wave,difficulty: advanced,mobile" `
  --body @"
## Description
Refactor all dashboard components to be fully responsive on mobile devices.
Implement touch-friendly interactions and optimize layout for small screens (375px+).

## Task
- [ ] Audit all dashboard pages on mobile (375px-768px widths)
- [ ] Implement collapsible mobile sidebar navigation
- [ ] Make Recharts charts responsive (use ``ResponsiveContainer`` correctly)
- [ ] Optimize touch interactions for tables and forms
- [ ] Fix overflow and scrolling issues on small screens
- [ ] Add mobile-specific features (bottom sheet for modals)
- [ ] Test on real devices / Chrome DevTools mobile simulation

## Components to Update
- ``AdminDashboard.tsx``
- ``FreelancerDashboard.tsx``
- ``ClientDashboard.tsx``
- ``Invoices.tsx``
- ``Sidebar/Navigation``

## Acceptance Criteria
- [ ] All pages usable at 375px width
- [ ] No horizontal scrolling
- [ ] Charts readable on mobile
- [ ] Sidebar collapses to hamburger menu
- [ ] Touch interactions work smoothly
- [ ] Tests added for responsive layouts

## ⚡ Drips Wave Reward
- **Effort**: 6-8 hours
- **Reward**: 300-400 XLM
- **Difficulty**: 🔴 Advanced
"@

Write-Host "[14/15] Creating: Build transaction verification and reconciliation..." -ForegroundColor Yellow
gh issue create --repo $repo `
  --title "[Backend] Build Stellar transaction verification and reconciliation system" `
  --label "enhancement,drips-wave,difficulty: advanced,blockchain" `
  --body @"
## Description
Build a robust system to verify Stellar transactions, handle failures,
and reconcile blockchain state with database state. This is a core
reliability feature for a production payment platform.

## Task
- [ ] Create a ``TransactionReconciliationService``
- [ ] Implement retry logic with exponential backoff for failed transactions
- [ ] Add transaction status tracking (pending → confirmed → failed)
- [ ] Build a background job that syncs DB state with Stellar Horizon
- [ ] Implement idempotency keys for failed retries (prevent double-spend)
- [ ] Add monitoring and alert hooks for failures
- [ ] Create recovery procedures for orphaned/stuck transactions

## Features
- Status tracking: pending, confirmed, failed
- Automatic retry with exponential backoff
- Database reconciliation background job (NestJS ``@Cron``)
- Alert system for repeated failures
- Manual admin intervention endpoint

## Acceptance Criteria
- [ ] Transactions reliably verified against Stellar Horizon
- [ ] Retries work correctly without double-spending
- [ ] Database stays in sync with Stellar ledger
- [ ] Tests cover all failure scenarios
- [ ] Monitoring metrics included

## Resources
- [Stellar Horizon API](https://developers.stellar.org/api)
- [NestJS Schedule](https://docs.nestjs.com/techniques/task-scheduling)
- [Stellar Transaction Lifecycle](https://developers.stellar.org/docs/glossary/transactions)

## ⚡ Drips Wave Reward
- **Effort**: 8-10 hours
- **Reward**: 400-500 XLM
- **Difficulty**: 🔴 Advanced
"@

Write-Host "[15/15] Creating: Build comprehensive admin analytics dashboard..." -ForegroundColor Yellow
gh issue create --repo $repo `
  --title "[Frontend] Build comprehensive admin analytics dashboard with export" `
  --label "feature,drips-wave,difficulty: advanced,analytics" `
  --body @"
## Description
Extend the admin analytics dashboard with advanced metrics, trend visualizations,
date range filtering, and CSV/PDF export functionality.

## Task
- [ ] Add date range pickers for filtering (daily/weekly/monthly)
- [ ] Add user growth analytics chart
- [ ] Add payment success/failure rate chart
- [ ] Add dispute rate metric and trend
- [ ] Add Stellar channel account health summary card
- [ ] Implement CSV export for all metric tables
- [ ] Implement PDF report generation (similar to invoice PDF)
- [ ] Optimize charts for real-time updates via polling

## Metrics to Display
| Metric | Chart Type |
|---|---|
| Active users (DAU/WAU/MAU) | Line chart |
| Total XLM volume | Area chart |
| Payment success rate | Donut chart |
| Dispute rate | Bar chart |
| User growth trend | Line chart |
| Channel account health | Status cards |

## Acceptance Criteria
- [ ] Dashboard loads in under 2 seconds
- [ ] All charts render correctly with real or seeded data
- [ ] Date range filters work correctly
- [ ] CSV export downloads a valid file
- [ ] PDF export generates a readable report
- [ ] Mobile responsive
- [ ] Tests included

## ⚡ Drips Wave Reward
- **Effort**: 8-10 hours
- **Reward**: 400-500 XLM
- **Difficulty**: 🔴 Advanced
"@

Write-Host "`n=============================================" -ForegroundColor Cyan
Write-Host "✅ All 15 Drips Wave issues created!" -ForegroundColor Green
Write-Host "View them at: https://github.com/$repo/issues" -ForegroundColor Cyan
