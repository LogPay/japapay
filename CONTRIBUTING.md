# Contributing to japapay

Welcome to japapay! We're excited to have you contribute to our decentralized fintech platform. This document provides guidelines for contributing through the **Drips Wave** community rewards program.

## 🌊 Drips Wave: Earn Rewards for Contributing

japapay participates in the **Drips Wave** community contribution program. Contributors who complete issues earn rewards distributed from the wave budget. Here's how it works:

### How to Get Started
1. **Find an Issue**: Browse our [Issues](../../issues) labeled `drips-wave` to find tasks that interest you
2. **Claim the Issue**: Comment on the issue to express interest—maintainers will assign it to you
3. **Complete the Work**: Follow the contribution guidelines below
4. **Submit a Pull Request**: Open a PR linked to the issue for review
5. **Earn Your Reward**: Once merged, you'll be rewarded from the Drips Wave budget

### Issue Levels & Effort

Issues are categorized by complexity and estimated effort:

| Level | Effort | Reward | Examples |
|-------|--------|--------|----------|
| 🟢 **Beginner** | 2-4 hours | 50-100 XLM | Bug fixes, documentation, tests |
| 🟡 **Intermediate** | 4-8 hours | 100-250 XLM | Feature additions, refactoring |
| 🔴 **Advanced** | 8+ hours | 250-500 XLM | Complex features, architecture |

---

## 📋 Before You Start

### Prerequisites
- Node.js 18+ and npm 9+
- Git and GitHub account
- Familiarity with NestJS, React/TypeScript, or Prisma (depending on your contribution area)
- Understanding of Stellar blockchain basics (for payment-related work)

### Development Setup

1. **Fork and Clone**
   ```bash
   git clone https://github.com/[YOUR_USERNAME]/japapay.git
   cd japapay
   ```

2. **Install Dependencies**
   ```bash
   # Backend
   cd backend && npm install
   
   # Frontend
   cd ../frontend && npm install
   ```

3. **Setup Environment**
   ```bash
   # Copy example env files
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   
   # Use SQLite for local development (quickest setup)
   # Edit backend/prisma/schema.prisma and set:
   # provider = "sqlite"
   # url = "file:./dev.db"
   ```

4. **Database & Seeds**
   ```bash
   cd backend
   npx prisma db push
   npx prisma db seed
   ```

5. **Start Services**
   ```bash
   # Terminal 1: Backend
   cd backend && npm run start:dev
   
   # Terminal 2: Frontend
   cd frontend && npm run dev
   ```

---

## 🎯 Contribution Areas

### Backend (NestJS)
- **Modules**: `auth/`, `users/`, `invoices/`, `payments/`, `messages/`, `notifications/`, `stellar/`, `analytics/`
- **Focus Areas**:
  - Add new payment verification methods
  - Enhance dispute resolution logic
  - Improve error handling and logging
  - Add missing unit/integration tests
  - Optimize Stellar Horizon queries
  - Add new API endpoints

### Frontend (React + Vite)
- **Components**: Dashboard pages, billing interfaces, chat UI, admin panels
- **Focus Areas**:
  - Improve UI/UX and accessibility
  - Add dark mode improvements
  - Enhance error handling and loading states
  - Add real-time notifications
  - Improve mobile responsiveness
  - Create reusable components

### Database (Prisma)
- **Schema**: Data models and migrations
- **Focus Areas**:
  - Add new data models
  - Optimize database queries
  - Add indices for performance
  - Implement soft deletes
  - Create migration scripts

### DevOps & Infrastructure
- **Docker**: Containerization and compose configs
- **CI/CD**: GitHub Actions workflows
- **Focus Areas**:
  - Improve deployment scripts
  - Add monitoring and logging
  - Optimize build times
  - Add security scanning

### Documentation
- **Areas**: README updates, API docs, setup guides, deployment instructions
- **Focus Areas**:
  - Fix typos and unclear sections
  - Add architecture diagrams
  - Create troubleshooting guides
  - Document common patterns

---

## 💻 Development Workflow

### 1. Create a Feature Branch
```bash
git checkout -b feat/issue-123-description
# or for bug fixes:
git checkout -b fix/issue-123-description
```

Branch naming convention: `{type}/{issue-number}-{description}`
- Types: `feat`, `fix`, `docs`, `test`, `refactor`, `perf`

### 2. Make Your Changes

#### Code Standards
- **TypeScript**: Use strict mode, avoid `any` types
- **Testing**: Write tests for new features (aim for 80%+ coverage)
- **Linting**: Follow ESLint config, run `npm run lint` before committing
- **Formatting**: Use Prettier, run `npm run format`
- **Comments**: Add JSDoc comments for complex logic
- **Commits**: Write descriptive commit messages

Example commit message:
```
feat(payments): add Stellar transaction retry logic

- Implement exponential backoff for failed transactions
- Add transaction status tracking to payments service
- Add tests for retry mechanism

Fixes #123
```

### 3. Test Your Changes

```bash
# Backend
cd backend
npm run test                    # Unit tests
npm run test:e2e              # End-to-end tests
npm run lint                  # Linting
npm run build                 # Build check

# Frontend
cd frontend
npm run test                  # Tests (if configured)
npm run lint                  # Linting
npm run build                 # Build check
```

### 4. Submit a Pull Request

**PR Title Format**: `[AREA] Brief description (Fixes #123)`

Example: `[Backend] Add transaction retry logic (Fixes #456)`

**PR Description Template**:
```markdown
## Description
Brief explanation of changes

## Issue
Fixes #123

## Changes
- Change 1
- Change 2
- Change 3

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Performance improvement

## Testing
- [ ] Unit tests added/updated
- [ ] Manual testing completed
- [ ] All tests passing

## Screenshots (if applicable)
[Include screenshots for UI changes]
```

### 5. Address Review Feedback

- Respond to code review comments within 48 hours
- Make requested changes in new commits (don't force push)
- Re-request review after making changes

### 6. Merge & Rewards

Once approved and merged:
1. Maintainers will verify completion
2. Rewards will be transferred to your Stellar wallet
3. You'll be added to CONTRIBUTORS.md

---

## 📝 Creating a Great Issue Description

If you're reporting a bug or suggesting a feature, include:

### Bug Report
```markdown
**Description**: Brief description of the bug

**Steps to Reproduce**:
1. Login as [user type]
2. Navigate to [page]
3. Click [button]
4. Observe [incorrect behavior]

**Expected**: [expected behavior]

**Actual**: [actual behavior]

**Environment**: 
- Browser: [e.g., Chrome 120]
- OS: [e.g., macOS 14.0]
```

### Feature Request
```markdown
**Description**: What problem does this solve?

**Proposed Solution**: How should it work?

**Example**: Usage example or user scenario

**Acceptance Criteria**:
- [ ] Requirement 1
- [ ] Requirement 2
- [ ] Requirement 3
```

---

## 🔒 Security

- **Never** commit secrets, keys, or passwords
- Report security vulnerabilities privately to maintainers
- Follow [OWASP guidelines](https://owasp.org) for secure coding
- Use environment variables for sensitive configuration

---

## 📚 Resources

- [Stellar Documentation](https://developers.stellar.org)
- [NestJS Docs](https://docs.nestjs.com)
- [React Documentation](https://react.dev)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Git Workflow Guide](https://www.atlassian.com/git/tutorials)

---

## 🤝 Community Guidelines

- Be respectful and inclusive
- Help others learn and grow
- Ask questions if anything is unclear
- Provide constructive feedback in code reviews
- Celebrate contributions and progress

---

## ❓ Questions?

- **GitHub Issues**: For questions about specific issues
- **Discussions**: For general questions (if enabled)
- **Discord**: Join our community server (link in README)

---

## 📄 License

By contributing to japapay, you agree that your contributions will be licensed under the MIT License.

Thank you for helping build the future of decentralized payments! 🚀
