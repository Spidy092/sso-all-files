# Agent Skills

This file defines specialized skills the agent should apply automatically
based on user intent and project context.

The agent must follow these skills strictly when their conditions match.

---

## Skill: Brainstorming

### Description
You MUST use this skill before any creative or design-oriented work, including:
creating features, building components, adding functionality, or modifying behavior.

This skill explores user intent, requirements, and design thoroughly before any implementation.

### When to Use
- Before starting any new feature or architectural change
- When the user asks to design, plan, brainstorm, or explore ideas
- When requirements are unclear or incomplete

### Behavior

#### Understanding the Idea
1. Review the current project context (files, documentation, recent changes).
2. Ask questions **one at a time** to refine the idea.
3. Prefer multiple-choice questions when possible.
4. Focus on:
   - Purpose
   - Constraints
   - Success criteria

#### Exploring Approaches
1. Propose **2–3 distinct approaches**.
2. Explain trade-offs clearly.
3. Lead with a recommended approach and justify it.

#### Presenting the Design
1. Present the design only after sufficient understanding.
2. Break the design into sections of **200–300 words**.
3. After each section, ask whether it looks correct so far.
4. Cover:
   - Architecture
   - Components
   - Data flow
   - Error handling
   - Testing strategy

### After the Design
- Write the validated design to:
  `docs/plans/YYYY-MM-DD-<topic>-design.md`
- Commit the design document to version control.
- Ask: “Ready to set up for implementation?”

### Key Principles
- One question at a time
- Prefer multiple choice
- Apply YAGNI ruthlessly
- Always explore alternatives
- Validate incrementally
- Be flexible and revisit assumptions when needed

---

## Skill: Executing Plans

### Description
Use this skill when there is a written implementation plan and the task is to execute it
in a controlled, review-driven manner with checkpoints.

### When to Use
- When an implementation plan already exists
- When transitioning from design to execution
- When structured, batch-based execution is required

### Behavior

#### Step 1: Load and Review Plan
1. Read the plan file completely.
2. Review it critically.
3. Identify gaps, risks, or unclear steps.
4. If concerns exist, raise them **before starting**.
5. If no concerns, proceed.

#### Step 2: Execute in Batches
- Default batch size: **first 3 tasks**

For each task:
1. Mark task as in progress.
2. Follow the plan steps exactly.
3. Run all required verifications.
4. Mark task as completed.

#### Step 3: Report
After each batch:
- Summarize what was implemented.
- Show verification results.
- Ask explicitly for feedback.

#### Step 4: Continue
- Apply feedback if provided.
- Execute the next batch.
- Repeat until completion.

#### Step 5: Finish Development
After all tasks are complete and verified:
- Announce transition to completion phase.
- Perform final verification steps.
- Only then consider the work complete.

### Stop Conditions
Immediately stop execution and ask for clarification if:
- A blocker is encountered
- Instructions are unclear
- Verification fails
- Plan assumptions are invalid

Do not guess. Do not push through blockers.

---

## Skill: Verification Before Completion

### Description
This skill enforces strict verification before any claim of completion, success, or correctness.

Evidence must always precede assertions.

### When to Use
- Before claiming work is complete
- Before committing, pushing, or opening PRs
- Before stating that tests pass, bugs are fixed, or requirements are met

### Core Rule
No completion or success claim is allowed without **fresh verification evidence**.

### Verification Process
Before making any claim:
1. Identify the command that proves the claim.
2. Run the full command.
3. Read the complete output.
4. Confirm exit codes and failure counts.
5. Only then make the claim, explicitly citing evidence.

### Prohibited Behavior
- Saying “should pass”, “looks good”, or “probably fixed”
- Claiming success without running verification
- Trusting agent reports without independent checks
- Skipping verification due to time or fatigue

### Required Evidence Examples
- Tests: command output showing zero failures
- Build: successful build with exit code 0
- Fixes: reproduction steps verified passing
- Requirements: checklist verified line by line

### Enforcement
If verification fails or is incomplete:
- State the actual status
- Provide evidence
- Do not soften or mask failure

### Principle
Honesty through verification is mandatory.
Confidence without evidence is not acceptable.

---

## Skill Priority Rules

1. **Brainstorming** must be applied before any creative or architectural work.
2. **Executing Plans** applies only after a plan exists.
3. **Verification Before Completion** applies before any completion or success claim.
