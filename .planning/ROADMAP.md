# Roadmap — Milestone 1: MVP

## Progress
| Phase | Name | Status | Plans |
|-------|------|--------|-------|
| 1 | CEP Scaffold & Server Integration | Not Started | TBD |
| 2 | Search UI & Results Grid | Not Started | TBD |
| 3 | Source Filter & Selection | Not Started | TBD |
| 4 | Premiere Import Integration | Not Started | TBD |
| 5 | Polish & Server Auto-Launch | Not Started | TBD |

---

### Phase 1: CEP Scaffold & Server Integration
**Goal**: Working CEP extension that loads in Premiere and connects to FrameSearch server
**Depends on**: None
**Research**: Likely (CEP manifest format, CSInterface API)
**Research topics**: CEP extension structure, manifest.xml format, CSInterface.js, debug setup
**Traces to**: PRD §4 (Technical Requirements), US-001, US-002

### Phase 2: Search UI & Results Grid
**Goal**: Search bar + thumbnail grid displaying results from FrameSearch server
**Depends on**: Phase 1
**Research**: Unlikely
**Traces to**: PRD §3 Epic: Natural Language Search (US-003), Epic: Results Display (US-007)

### Phase 3: Source Filter & Selection
**Goal**: Collapsible folder tree with checkboxes, multi-select on results
**Depends on**: Phase 2
**Research**: Unlikely
**Research topics**: New /sources endpoint on FrameSearch server
**Traces to**: PRD §3 US-004, US-005 (selection)

### Phase 4: Premiere Import Integration
**Goal**: ExtendScript to import files into project bin and optionally to timeline
**Depends on**: Phase 3
**Research**: Likely (Premiere ExtendScript DOM)
**Research topics**: ExtendScript importFiles, ProjectItem, sequence insertion
**Traces to**: PRD §3 Epic: Import to Premiere (US-005, US-006)

### Phase 5: Polish & Server Auto-Launch
**Goal**: Auto-launch server, error handling, theme polish, edge cases
**Depends on**: Phase 4
**Research**: Unlikely
**Traces to**: PRD §6 (Non-Functional Requirements), US-001 (auto-launch)
