# Implementation Plan: HotAC Core Data Models

**Branch**: `001-hotac-core-models` | **Date**: 2026-06-27 | **Spec**: [spec.md](spec.md)

## Summary

Define core data model: Campaign, Pilot, Ship, Loadout, Encounter entities with soft deletes, optimistic locking, REST API, and mobile-first frontend. Foundation for HotAC v0.7 campaign tracker on Azure (Cosmos DB, Functions, Next.js).

## Technical Context

- **Language**: TypeScript (Node.js 20+)
- **Frontend**: Next.js 15 + React 19 + Tailwind CSS
- **Backend**: Azure Functions (REST/JSON API)
- **Storage**: Azure Cosmos DB (Postgres API)
- **Auth**: Azure AD B2C (row-level security)
- **Testing**: Vitest (95%+ coverage per SC-006; >80% baseline per constitution) + Playwright (e2e)
- **Performance**: <200ms queries (p95 <500ms), <100ms API responses
- **Constraints**: Soft delete (90d), optimistic locking (version field), strict TypeScript, no `any`

## Constitution Check

**GATE: PASS** - All 5 principles aligned (low cost, mobile-first, strong typing, security, deterministic PDF)

## Project Structure

specs/001-hotac-core-models/
+-- plan.md (this file)
+-- research.md (Phase 0)
+-- data-model.md (Phase 1)
+-- contracts/ (Phase 1)
+-- quickstart.md (Phase 1)

backend/src/: models, services, api, middleware, db
frontend/src/: pages, components, hooks, services

## Phase 0: Research

Resolved: Cosmos DB patterns, RLS implementation, optimistic locking, soft delete automation, mobile forms. See research.md.

## Phase 1: Design & Contracts

Complete: data-model.md (schema), contracts/ (API), quickstart.md (validation scenarios).

**Status**: Ready for task implementation (see tasks.md).
