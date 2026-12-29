# Telegram UI Prototype — MOBC4307-647

A 20-screen Telegram interface prototype built with React Native and Expo as part of the MOBC4307-647 course project. All screens are connected through a shared navigation flow with local mock data (no backend or real SMS verification).

## Demo Verification Code
Enter any sample phone number on the phone login screen, then use the fixed demo code configured in `VerificationCodeScreen` / `AppContext` to enter the chat list.

## What Was Built
- Auth & Onboarding: Welcome, Phone Number (with country/dialing code selection), and Verification Code screens.
- Messaging & Discovery: Chat List (pinned, unread, and muted examples), Global Search, Contacts, New Message, Private Chat, Group Chat, and Channel Feed.
- Profiles, Media & Creation: Contact Profile, Shared Media (Media, Files, Links tabs), Media Viewer, Group Info, New Group (members and details), Channel Info, and New Channel.
- Settings & Controls: Settings, Privacy/Appearance controls, and About/Help, all wired to shared state in `src/context/AppContext.js` and routed via `ScreenRouter` in `App.js`.

## AI Assistance
Used AI during development to draft and refine UI components, wire shared context and navigation parameters, and review screen consistency, followed by manual testing and adjustments in the project.