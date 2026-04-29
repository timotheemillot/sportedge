# SportEdge AI Product Context

## Purpose

This file is the base context for AI agents building the SportEdge application, with the current scope focused on the MVP web product.

Use it as the main source of truth for product intent, user flows, UX direction, MVP boundaries, and brand rules. Keep outputs practical, simple, and implementation-friendly. This document is not a full PRD, not a technical architecture file, and not a long academic brief.

## Core Product Direction

SportEdge is a French sports and wellness brand built around motivation, regularity, and a positive relationship with exercise.

The product should help users maintain a sustainable sports routine without pressure, guilt, or comparison. It should feel supportive, adaptive, and human. The central belief remains:

> The right workout is the one people want to follow.

SportEdge must not drift into a performance-first or comparison-first product. Personal progress is allowed, but it must always be framed as self-improvement, not competition.

## Non-Negotiable Constraints

- The application must be in French for all user-facing content.
- The product must be designed mobile first.
- The artistic direction must follow the root logo asset: `C:\Projet SPORTEDGE\sportedge-logo.png.png`.

This means:

- all labels, buttons, screens, notifications, messages, and coaching copy must be written in French
- mobile layout, mobile navigation, touch interactions, and small-screen readability must drive the product design
- visual choices must derive from the SportEdge logo before any other design inspiration is introduced

## Audience

The primary audience is adults aged 25 to 40 with busy lives, fluctuating motivation, and a desire to stay active in a way that fits real life.

Typical users:

- want structure, but not rigid programs
- want short or adaptable sessions
- want to feel encouraged instead of judged
- dislike social comparison and performance pressure
- respond well to supportive personalization

## Product Principles

All product decisions should follow these rules:

- Motivation first, performance second.
- Support consistency over intensity.
- Adapt workouts to the user's day and energy.
- Keep progress simple, positive, and easy to understand.
- Make the AI feel supportive, not robotic or intrusive.
- Never punish missed sessions.
- Never use rankings or direct comparison between users.
- Keep the MVP intentionally focused.

## Onboarding Flow

The onboarding flow is a core part of the MVP and should be treated as a fixed product reference.

### Page 1: Questionnaire

The first page gathers the core inputs used to personalize the experience.

Required inputs:

- Goal selection:
  - weight loss, with target kilograms
  - mental well-being
  - personal sport progress, captured through a chatbot-style prompt where the user describes what they want to achieve
- Sport:
  - `renforcement musculaire` only for now
- Level:
  - `debutant`
  - `intermediaire`
  - `sportif`
  - this level can be changed later
- Calendar planning:
  - the user plans training moments from the start

### Page 2: Sign Up

The second page handles account creation.

Required inputs:

- first name
- last name
- nickname
- password or Google sign-in

After sign-up, show a notification popup asking whether the user wants to enable notifications:

- yes
- no

## Core App Structure

The MVP navigation must include these sections:

- `Planning`
- `Training`
- `Profil`
- `Parametres`

Keep this structure simple and mobile friendly.

## Workout Flow

The workout experience is one of the main MVP loops and must be explicit in the context.

### Pre-workout check-in

Before each workout, the AI coach asks:

`Avez-vous passe une bonne journee ?`

The user answers by tapping one of three mood options:

- good day
- so-so day
- bad day

The workout must adapt based on that answer.

### During the workout

Each exercise is shown through a character or visual exercise demo.

The exercise block includes:

- the exercise demonstration
- a timer or countdown
- a rest period after the exercise
- controls under the exercise to:
  - skip the exercise
  - finish or validate the exercise

### End of workout

At the end of the session:

- the app gives a positive closing message
- the product proposes planning the next workout
- the AI uses the session outcome to improve future adaptation

## Adaptation Rules

The product must clearly adapt to user context.

Core adaptation rules:

- workout planning depends on the onboarding questionnaire and the user's chosen schedule
- the AI adjusts the workout based on the pre-session mood answer
- if the user misses a session, the app must replan supportively instead of punishing or shaming them
- if the user skips an exercise or stops because it is too difficult, the AI must respond positively and adjust the workout
- notifications must be personalized and encouraging

The adaptation tone should always reduce guilt and preserve motivation.

## MVP Feature Scope

The MVP should stay focused on a small number of meaningful features:

- onboarding questionnaire
- account creation
- notification opt-in
- training planning
- AI coach mood check-in
- adaptive workout session
- exercise demo with timer and rest
- skip or finish exercise actions
- positive end-of-session message
- next-session planning
- profile and settings basics

## What To Avoid

Do not add these elements to the MVP direction unless explicitly requested later:

- rankings
- competitive leaderboards
- forced comparison between users
- performance-heavy dashboards
- overly complex community systems
- desktop-first layouts
- visual styles unrelated to the SportEdge logo identity

## Art Direction Rules

The visual direction must follow the logo file at the project root: `C:\Projet SPORTEDGE\sportedge-logo.png.png`.

AI agents should extract the main visual cues from that asset:

- aqua or teal dominant color family
- blue accent color
- rounded and flowing geometric shapes
- energetic but clean look
- simple, modern, approachable identity

The UI should feel:

- fresh
- optimistic
- sporty without aggression
- soft enough to support the brand's empathetic positioning

Avoid dark, harsh, ultra-competitive, or overly generic fitness aesthetics if they conflict with the logo direction.

## Guidance For AI Agents

When using this context to design or build the application:

- keep the context file in English if needed for AI work, but keep the product itself in French
- write all user-facing text in French
- design every primary flow mobile first
- derive the visual language from the logo before making UI decisions
- preserve the non-competitive product positioning
- treat "performance" as personal progress only
- keep the product simple, encouraging, and adaptive
- choose supportive copy over pushy coaching language
- prefer clarity over feature breadth

## Practical Use

This file can be used as base context for:

- product framing
- UX writing
- screen planning
- onboarding design
- workout flow design
- AI coach behavior
- implementation guidance for the MVP

If future deliverables add new information, only keep what improves clarity, MVP direction, or implementation usefulness.
