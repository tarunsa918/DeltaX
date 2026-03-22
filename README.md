# DeltaX

**DeltaX** is a comprehensive, modern issue-tracking and project management tool designed specifically for developers and engineering teams. It streamlines your workflow by closely integrating with version control, providing an intuitive interface for managing tasks, and facilitating seamless team collaboration. 

---

## What Problem Does it Solve?

Development teams often struggle with disjointed tools. Code lives in GitHub, tasks are tracked in a separate issue tracker, and communication happens in yet another app. This fragmented ecosystem and context switching leads to:

- **Lost Traceability**: It becomes incredibly difficult to track exactly which commit resolved which bug or implemented which feature.
- **Workflow Friction**: Manually updating issue statuses, linking PRs, and moving tickets after merging code is tedious and error-prone.
- **Communication Silos**: Important technical context about a task gets lost when discussions happen outside the issue context.

**DeltaX solves this by unifying the developer workflow.** It brings your code, project tasks, and communication together into one centralized hub, ensuring everyone on the team is aligned, informed, and highly productive.

---

## Key Features & How It Works

### 1. Seamless Git Integration
DeltaX integrates seamlessly with your Git repositories. By using simple commit message conventions (e.g., `Fix #123`), webhooks automatically parse your commits and link them directly to the relevant issues. This provides instant visibility into the code changes associated with any task without ever having to leave the platform.

### 2. Intuitive Project Boards
Organize work effectively using customizable, scrollable Kanban-style project boards. Track issues through various workflow states (To Do, In Progress, Done). The interface is designed for speed and rich interactions, allowing teams to quickly visualize sprint progress at a glance.

### 3. Team Collaboration & Access Control
Building software is a team sport. DeltaX makes collaboration frictionless:
- **Streamlined Onboarding**: Easily bring your entire team onto the platform through secure, automated email invitations or shareable invite links.
- **Role-Based Access**: Granularly manage permissions on a per-project basis, ensuring team members have the appropriate level of access to repositories and boards.

### 4. Real-time Communication & Notifications
Stay continuously updated with real-time, sleek in-app notifications. Whether a teammate creates a new project, leaves a comment, or links a new commit, you get notified instantly via clean, non-intrusive UI popups.

### 5. Flexible Subscription Model
DeltaX grows with your team, offering a flexible freemium pricing model:
- **7-Day Free Trial**: Get full, unrestricted access to all platform capabilities the moment you sign up.
- **Pro Plan**: For just ₹499/month, unlock unlimited projects, unlimited issues, team collaboration, and priority support. Payments are securely handled via Razorpay.

---

## How It Helps Developers

- **Eliminates Context Switching**: By linking commits to issues and providing in-app updates, developers can stay deep in their code instead of bouncing between multiple browser tabs.
- **Improves Code Traceability**: Every bug fix, feature addition, and codebase change is permanently linked to its context. This makes auditing, future debugging, and onboarding new developers much faster.
- **Automates the Mundane**: Automated issue linking via webhooks means less manual data entry and more time actually building and shipping software.
- **Promotes Transparency**: Centralized discussions and real-time notifications ensure the entire engineering org is on the same page regarding project momentum and blockers.

---

## Built For Performance
Under the hood, DeltaX is built using a modern, scalable web stack tailored for responsiveness:
- **Frontend**: Next.js (App Router), React
- **Backend**: Node.js, Express
- **Database Architecture**: MongoDB
- **Integrations**: GitHub Webhooks, Razorpay Payment Gateway
