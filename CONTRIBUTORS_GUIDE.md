# 🌊 Drips Wave Maintainer Guide

This guide helps project maintainers manage the Drips Wave community contribution program effectively.

## 📋 Your Responsibilities

### 1. Issue Management
- Create and review contributor issues
- Assign issues to contributors who claim them
- Monitor issue progress
- Ensure acceptance criteria are met before approving PRs

### 2. Contributor Support
- Respond to questions within 24 hours
- Provide guidance and unblock issues
- Give constructive code review feedback
- Celebrate contributions publicly

### 3. Reward Distribution
- Verify completed work meets acceptance criteria
- Transfer XLM rewards to contributor wallets
- Maintain accurate records
- Ensure timely payments (within 7 days)

### 4. Program Promotion
- Update contributor leaderboard
- Share success stories
- Recruit new contributors
- Monitor and improve program efficiency

---

## 🔄 Workflow: From Issue to Payment

### Phase 1: Issue Creation
1. **Write Clear Issue**: Use templates from `.github/ISSUE_TEMPLATE/`
2. **Set Correct Labels**: 
   - `drips-wave` - Required for all program issues
   - `difficulty: beginner|intermediate|advanced`
   - `good first issue` - For beginner tasks
3. **Add to Project**: Add to "Drips Wave" GitHub Project board
4. **Announce**: Tweet/share new issues with `#DripWave` hashtag

### Phase 2: Claim & Assignment
1. **Contributor Comments**: "I'd like to work on this"
2. **Verify Engagement**: Check contributor's history/profile
3. **Assign Issue**: Use GitHub "Assign to me" → "Assign to"
4. **Set Expectation**: Comment with timeline expectations

### Phase 3: Development
1. **Monitor Progress**: Check for questions/blockers
2. **Provide Guidance**: Help unblock without doing the work
3. **Review Code**: Request changes if needed
4. **Merge PR**: Ensure quality standards met

### Phase 4: Payment
1. **Verify Completion**: Confirm all criteria met
2. **Request Stellar Address**: If not in profile
3. **Prepare Payment**: Document transaction
4. **Transfer XLM**: Use Stellar CLI or wallet app
5. **Confirm Receipt**: Have contributor verify payment
6. **Update Records**: Add to CONTRIBUTORS.md

---

## 💰 Payment Management

### Setting Up Payment System

#### Option 1: Individual Wallet (Recommended for Small Programs)
```bash
# Install Stellar CLI
npm install -g stellar-cli

# Create or use existing wallet
stellar account create

# Or use existing key
export STELLAR_SECRET_KEY="your-secret-key"
```

#### Option 2: Multi-Signature Account
For larger programs, use multi-sig for security:
```bash
stellar account create --multisig
```

### Payment Process

```bash
#!/bin/bash
# Script to send reward payment

CONTRIBUTOR_ADDRESS=$1
AMOUNT=$2
MEMO=$3

stellar transaction send \
  --destination-account "$CONTRIBUTOR_ADDRESS" \
  --asset native \
  --amount "$AMOUNT" \
  --memo-text "$MEMO"
```

### Tracking Payments

Create a spreadsheet with:
- Contributor name / GitHub handle
- Issue number(s) completed
- Estimated hours
- Reward amount (XLM)
- Stellar wallet address
- Transaction hash
- Payment date
- Status (pending/sent/confirmed)

---

## 📊 GitHub Issue Template Management

### Creating Issues Efficiently

1. **Use GitHub UI Templates**
   - `.github/ISSUE_TEMPLATE/drips-wave-bug.md`
   - `.github/ISSUE_TEMPLATE/drips-wave-feature.md`
   - `.github/ISSUE_TEMPLATE/drips-wave-task.md`

2. **Batch Creation with CLI**
   ```bash
   # Create from template
   gh issue create \
     --title "[Backend] Fix TypeScript any types" \
     --body "$(cat issue-template.md)" \
     --label "drips-wave,difficulty: beginner"
   ```

3. **Use GitHub Projects for Organization**
   - Create "Drips Wave" project board
   - Columns: To Do, In Progress, In Review, Done
   - Automatically move PRs to review when linked

---

## 👥 Contributor Workflow

### First-Time Contributor Checklist

When someone expresses interest in an issue:

```markdown
Thanks for your interest! Here's what to do:

1. **Fork the repo**: Click "Fork" on GitHub
2. **Clone locally**: \`git clone <your-fork>\`
3. **Read setup**: See [CONTRIBUTING.md](CONTRIBUTING.md)
4. **Create branch**: \`git checkout -b feat/issue-123-description\`
5. **Make changes**: Follow code standards
6. **Test**: Run \`npm test && npm run lint\`
7. **Commit**: Use descriptive commit messages
8. **Push**: \`git push origin feat/issue-123-description\`
9. **Create PR**: Link to this issue (#123)
10. **Address feedback**: Respond to review comments

Questions? Reply here or check our [FAQs](DRIPS_WAVE.md#-faq).
```

### PR Review Checklist

Before approving PRs:
- [ ] Code follows style guide (run `npm run lint`)
- [ ] All tests pass (`npm test`)
- [ ] Acceptance criteria met
- [ ] Documentation updated (if needed)
- [ ] No security issues
- [ ] Commit messages are clear
- [ ] No merge conflicts
- [ ] Contributor info updated in CONTRIBUTORS.md

---

## 📈 Monitoring Program Health

### Key Metrics to Track

1. **Contributor Metrics**
   - Total contributors
   - New contributors per week
   - Contributors by difficulty level
   - Active contributors (past 30 days)

2. **Issue Metrics**
   - Total issues created
   - Issues claimed
   - Issues completed
   - Average completion time
   - Completion rate (closed/created)

3. **Financial Metrics**
   - Total XLM distributed
   - Average reward per issue
   - Spending vs. budget
   - Cost per contribution

### Monthly Report Template

```markdown
## Drips Wave Program Report - [Month/Year]

### Contributors
- **New**: [N] contributors
- **Active**: [N] in past 30 days
- **Total**: [N] all-time

### Issues
- **Created**: [N] new issues
- **Completed**: [N] issues closed
- **Completion Rate**: [X]%
- **Avg Completion Time**: [X] days

### Rewards
- **Distributed**: [X] XLM
- **Paid Out**: [N] payments
- **Avg Reward**: [X] XLM
- **Budget Used**: [X]%

### Top Contributors
1. [Name] - [X] issues
2. [Name] - [X] issues
3. [Name] - [X] issues

### Highlights
- [Success story 1]
- [Success story 2]
- [Improvement made]

### Next Month
- Focus areas
- Expected contributors
- Budget allocation
```

---

## 🎯 Best Practices for Issue Creators

### DO ✅
- Write clear, specific requirements
- Provide code examples and references
- Include acceptance criteria
- Link to documentation
- Estimate effort realistically
- Respond to questions quickly
- Give credit generously
- Review code thoughtfully
- Celebrate contributions
- Provide constructive feedback

### DON'T ❌
- Create vague or ambiguous issues
- Ignore contributor questions
- Skip code review
- Change requirements mid-stream
- Blame contributors for delays
- Delete contributor comments
- Forget to thank contributors
- Delay payments
- Over-engineer simple tasks
- Assign issues without context

---

## 🛠️ Tools & Resources

### Essential Tools
- **GitHub Issues**: Issue tracking and templates
- **GitHub Projects**: Kanban board for workflow
- **GitHub CLI**: Bulk operations (gh-cli)
- **Stellar CLI**: Payment processing
- **Freighter Wallet**: GUI for payments (optional)

### Communication
- **GitHub Issues**: Technical discussions
- **GitHub Discussions**: General questions
- **Discord**: Real-time community chat
- **Email**: Official communications

### Monitoring
- **GitHub Insights**: Contributor graphs
- **Google Sheets**: Custom metrics tracking
- **Stellar Expert**: Transaction verification

---

## 🚨 Troubleshooting

### Issue: Contributor Inactive After Claiming

**Solution**:
1. Comment after 3 days: "How's progress? Need any help?"
2. After 1 week: "Would you like help or should I reassign?"
3. After 2 weeks: "Reassigning due to inactivity"

### Issue: PR Quality Issues

**Solution**:
1. Request specific changes (not just "fix this")
2. Offer to help debug
3. Link to existing code examples
4. Suggest a pair programming session

### Issue: Payment Disputes

**Solution**:
1. Review acceptance criteria again
2. Document what was completed vs. promised
3. Find middle ground if partial completion
4. Document decision for future reference

### Issue: Contributor Frustration

**Solution**:
1. Acknowledge their concerns
2. Offer support and resources
3. Consider adjusting scope
4. Follow up positively after resolution

---

## 📝 Administrative Tasks

### Weekly
- [ ] Check for unanswered contributor questions
- [ ] Review PR activity
- [ ] Update project board
- [ ] Verify no blocked issues

### Monthly
- [ ] Process all pending payments
- [ ] Update contributor leaderboard
- [ ] Create monthly report
- [ ] Plan new issues for next month
- [ ] Share success stories publicly

### Quarterly
- [ ] Evaluate program metrics
- [ ] Gather contributor feedback
- [ ] Adjust reward levels if needed
- [ ] Plan program improvements
- [ ] Review budget allocation

---

## 🎓 Training Contributors

### Onboarding Resources
1. Create onboarding issue: "Getting Started with japapay"
2. Record video walkthrough of setup
3. Create troubleshooting guide
4. Share common patterns
5. Maintain FAQ

### Code Standards
- Share your ESLint config
- Provide code style guide
- Show examples of good PRs
- Link to architecture docs
- Offer code review mentoring

---

## 💡 Ideas for Program Growth

### Engagement Ideas
- Monthly contributor spotlight
- Leaderboard with prizes
- Milestone celebrations (100 contributors, 1000 XLM distributed)
- Referral bonuses for recruiting contributors
- Advanced tier for experienced contributors

### Scaling Ideas
- Train issue reviewers/mods
- Create contributor tier system
- Offer bounties for urgent issues
- Partner with other projects
- Create themed contribution weeks

### Community Ideas
- Weekly sync calls for active contributors
- Discord channel for contributors
- Blog post series about contributions
- Case studies of successful contributors
- Mentorship program

---

## 📖 Documentation Maintenance

Keep these files up-to-date:
- `CONTRIBUTING.md` - Contribution guidelines
- `DRIPS_WAVE.md` - Program overview
- `DRIPS_WAVE_ISSUES.md` - Issue templates
- `CONTRIBUTORS.md` - Contributor list
- `CONTRIBUTORS_GUIDE.md` - This file
- `.github/ISSUE_TEMPLATE/` - Templates

---

## 🔗 Helpful Links

**Internal**
- [CONTRIBUTING.md](CONTRIBUTING.md) - Contributor guide
- [DRIPS_WAVE.md](DRIPS_WAVE.md) - Program overview
- [CONTRIBUTORS.md](CONTRIBUTORS.md) - Contributor list

**External**
- [Stellar Developers](https://developers.stellar.org)
- [Drips Protocol](https://drips.network)
- [GitHub Issues Best Practices](https://docs.github.com/en/issues)
- [Open Source Guides](https://opensource.guide)

---

## ✅ Launch Checklist

Before going public:

- [ ] CONTRIBUTING.md written and reviewed
- [ ] DRIPS_WAVE.md published
- [ ] Issue templates created in .github/
- [ ] CONTRIBUTORS.md setup
- [ ] GitHub project board created
- [ ] First 10 issues created
- [ ] Stellar wallet setup for payments
- [ ] Payment tracking system in place
- [ ] README updated with Drips Wave info
- [ ] Discord/community channels ready
- [ ] Launch announcement prepared
- [ ] Core team trained on process

---

**Last Updated**: 2026-06-17

Ready to launch the Drips Wave program? Let's build amazing things together! 🌊
