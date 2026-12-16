#!/usr/bin/env python3
"""
Generates MyVolley's structured Firestore seed dataset from the 10 volleyball
coaching reference books in docs/:
  - seed/exercises.json          (36 complete drills with 9m x 18m court diagrams)
  - seed/knowledgeArticles.json  (16 coaching knowledge & error-correction guides)
  - seed/courtScenes.json        (8 multi-frame animated tactical presets)
  - seed/trainingTemplates.json  (3 complete 105-min 19:00-20:45 blueprints)

Run: python3 scripts/generate_seed_data.py
"""
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SEED_DIR = ROOT / "seed"
SEED_DIR.mkdir(parents=True, exist_ok=True)


def tok(tid, ttype, label, x, y):
    return {"id": tid, "type": ttype, "label": label, "x": x, "y": y}


def arr(aid, kind, x1, y1, x2, y2):
    return {"id": aid, "kind": kind, "from": {"x": x1, "y": y1}, "to": {"x": x2, "y": y2}}


def zone(zid, x, y, w, h, label="", color="rgba(37, 99, 235, 0.22)"):
    return {"id": zid, "x": x, "y": y, "width": w, "height": h, "label": label, "color": color}


def scene(frames, view_mode="full", show_zones=True):
    return {"viewMode": view_mode, "showZones": show_zones, "frames": frames}


# ---------------------------------------------------------------------------
# 1. EXERCISES CATALOGUE (36 complete drills across all phases, skills & tiers)
# ---------------------------------------------------------------------------
EXERCISES = [
    # ======================== WARMUP & PREHAB (5) ========================
    {
        "id": "ex-warmup-dynamic-prehab",
        "title": "Volleyball Dynamic Mobility & Shoulder/Landing Prehab",
        "summary": "Evidence-based dynamic warmup activating rotator cuffs, ankles, hips, and soft two-foot landing mechanics to prevent volleyball jumper's knee and shoulder impingement.",
        "instructions": "1. Jogging + high knees, butt kicks, and lateral defensive shuffles along the sidelines (4 min).\n2. Scapular & rotator cuff activation: arm circles, external rotations, overhead reaches, and wall/partner light throws (4 min).\n3. Core & ankle stability: lunges with twist, single-leg balance reaches, and low athletic ready-position hops (3 min).\n4. Soft landing progressions: low vertical jumps focusing on quiet, balanced two-foot landings with knees aligned over toes (4 min).",
        "coachingCues": [
            "Land quietly like a cat — hips back, knees tracking over middle toes.",
            "Keep shoulder blades pulled down and back during arm swings.",
            "Stay low in athletic posture on every lateral shuffle."
        ],
        "commonMistakes": [
            "Static stretching before the muscles are warm.",
            "Knees collapsing inward (valgus) on landing.",
            "Skipping shoulder activation before hitting or serving."
        ],
        "variations": {
            "easierForBronze": "Keep jumps to small pogo hops and emphasize footwork posture over jump height.",
            "harderForOr": "Add resistance-band shoulder external rotations and 3-step approach jump-landings with visual cue reactions."
        },
        "phase": "warmup",
        "targetSkills": ["defense", "spike", "block"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 15,
        "playersMin": 4,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["Optional mini-bands", "4 cones"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Sideline Dynamic Lanes",
                "tokens": [
                    tok("p1", "playerA", "1", 22, 24), tok("p2", "playerA", "2", 22, 42),
                    tok("p3", "playerA", "3", 22, 60), tok("p4", "playerA", "4", 22, 76),
                    tok("p5", "playerA", "5", 34, 24), tok("p6", "playerA", "6", 34, 42),
                    tok("cn1", "cone", "", 84, 24), tok("cn2", "cone", "", 84, 76),
                    tok("c1", "coach", "C", 54, 8),
                ],
                "arrows": [
                    arr("a1", "move", 26, 24, 80, 24),
                    arr("a2", "move", 26, 42, 80, 42),
                    arr("a3", "move", 26, 60, 80, 60),
                    arr("a4", "move", 26, 76, 80, 76),
                ],
                "zones": [],
            },
            {
                "id": "f2",
                "label": "Return Lateral Shuffles",
                "tokens": [
                    tok("p1", "playerA", "1", 78, 24), tok("p2", "playerA", "2", 78, 42),
                    tok("p3", "playerA", "3", 78, 60), tok("p4", "playerA", "4", 78, 76),
                    tok("p5", "playerA", "5", 66, 24), tok("p6", "playerA", "6", 66, 42),
                    tok("cn1", "cone", "", 84, 24), tok("cn2", "cone", "", 84, 76),
                    tok("c1", "coach", "C", 54, 8),
                ],
                "arrows": [
                    arr("a1", "move", 74, 24, 24, 24),
                    arr("a2", "move", 74, 60, 24, 60),
                ],
                "zones": [],
            },
        ], show_zones=False),
        "sourceBook": "Handbook of Sports Medicine and Science: Volleyball (Reeser & Bahr)",
        "sourceChapter": "Ch. 10–13: Injury Prevention, Shoulder & Knee Biomechanics",
    },
    {
        "id": "ex-warmup-butterflies",
        "title": "Butterflies (Continuous Pass–Set–Cover Warmup)",
        "summary": "Classic high-touch full-court volleyball warmup integrating serve/toss, serve-receive passing, setting/target catching, and continuous player rotation.",
        "instructions": "1. Place two servers/tossers behind opposite endlines, two passers in backcourt zones 5/6, and two targets/setters at the net (zone 2/3).\n2. Server serves (or tosses for Bronze) across the net to the passer.\n3. Passer passes cleanly to the target at the net; target catches (or sets to a shag line) and hands the ball to the serving line.\n4. Follow your ball: Server -> Passer -> Target -> Server on the opposite side, keeping 2–3 balls moving smoothly without collisions.",
        "coachingCues": [
            "Call 'MINE!' early before every pass.",
            "Face the server, angle your platform toward the target.",
            "Sprint smoothly through rotations so the court stays active."
        ],
        "commonMistakes": [
            "Walking lazily between stations and missing the next incoming serve.",
            "Passing too low or flat across the net instead of high to the target.",
            "Standing upright instead of split-stepping as the server contacts the ball."
        ],
        "variations": {
            "easierForBronze": "Start with easy high two-hand tosses from the 3m line instead of full endline serves.",
            "harderForOr": "Full jump-float serves, target sets to an outside attacker who hits a controlled downball, and track consecutive 3-point passes."
        },
        "phase": "warmup",
        "targetSkills": ["pass", "serve", "set"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 15,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["6–10 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Serve & Receive",
                "tokens": [
                    tok("s1", "playerB", "Sv", 170, 26), tok("s2", "playerB", "Sv", 170, 74),
                    tok("p1", "playerA", "P1", 32, 30), tok("p2", "playerA", "P2", 32, 70),
                    tok("t1", "playerA", "T1", 76, 38), tok("t2", "playerA", "T2", 76, 62),
                    tok("b1", "ball", "", 166, 26), tok("b2", "ball", "", 166, 74),
                    tok("c1", "coach", "C", 90, 6),
                ],
                "arrows": [
                    arr("a1", "ball", 164, 26, 36, 30),
                    arr("a2", "ball", 36, 30, 74, 38),
                    arr("a3", "ball", 164, 74, 36, 70),
                    arr("a4", "ball", 36, 70, 74, 62),
                ],
                "zones": [],
            },
            {
                "id": "f2",
                "label": "Follow Your Ball Rotation",
                "tokens": [
                    tok("s1", "playerB", "Sv", 130, 26), tok("s2", "playerB", "Sv", 130, 74),
                    tok("p1", "playerA", "P1", 74, 38), tok("p2", "playerA", "P2", 74, 62),
                    tok("t1", "playerA", "T1", 110, 20), tok("t2", "playerA", "T2", 110, 80),
                    tok("b1", "ball", "", 76, 38), tok("b2", "ball", "", 76, 62),
                    tok("c1", "coach", "C", 90, 6),
                ],
                "arrows": [
                    arr("a1", "move", 34, 30, 72, 38),
                    arr("a2", "move", 78, 38, 166, 26),
                    arr("a3", "move", 34, 70, 72, 62),
                    arr("a4", "move", 78, 62, 166, 74),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 10: Practicing",
    },
    {
        "id": "ex-warmup-partner-pepper",
        "title": "Progressive Partner & 3-Player Pepper",
        "summary": "High-repetition ball control warmup progressing from forearm passing and setting into controlled dig–set–downball rallies.",
        "instructions": "1. Pair up (or form triangles of 3) across the court width, 5–6 meters apart.\n2. Stage 1 (3 min): Continuous forearm passes to partner's chest; focus on quiet feet and angled platform.\n3. Stage 2 (3 min): Overhead setting back and forth with high hands and full follow-through.\n4. Stage 3 (4 min): Classic pepper — controlled hit (downball) -> dig high to self/partner -> set -> controlled hit. In 3-player pepper, attacker moves to defense after hitting.",
        "coachingCues": [
            "Dig high and toward the middle so your partner has time to set.",
            "Keep hands neutral and soft on the dig, don't swing the arms.",
            "Hit controlled topspin downballs directly at your partner, not away."
        ],
        "commonMistakes": [
            "Swinging wildly and ending the rally in two contacts.",
            "Standing flat-footed instead of stopping in defensive base before contact.",
            "Hitting too hard before shoulders are fully warm."
        ],
        "variations": {
            "easierForBronze": "Allow a catch-and-toss on the set contact or keep it to pass-set-pass without hard hitting.",
            "harderForOr": "Add a mandatory 1-arm emergency dig every 4th contact or run 4-person diamond pepper with movement after every touch."
        },
        "phase": "warmup",
        "targetSkills": ["pass", "set", "defense"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 10,
        "playersMin": 4,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["6 volleyballs (1 per pair)"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Partner Pepper Lanes",
                "tokens": [
                    tok("p1", "playerA", "1", 32, 24), tok("p2", "playerA", "2", 72, 24),
                    tok("p3", "playerA", "3", 32, 50), tok("p4", "playerA", "4", 72, 50),
                    tok("p5", "playerA", "5", 32, 76), tok("p6", "playerA", "6", 72, 76),
                    tok("p7", "playerB", "7", 108, 24), tok("p8", "playerB", "8", 148, 24),
                    tok("p9", "playerB", "9", 108, 50), tok("p10", "playerB", "10", 148, 50),
                    tok("p11", "playerB", "11", 108, 76), tok("p12", "playerB", "12", 148, 76),
                    tok("b1", "ball", "", 52, 24), tok("b2", "ball", "", 128, 50),
                ],
                "arrows": [
                    arr("a1", "ball", 36, 22, 68, 22),
                    arr("a2", "attack", 68, 26, 36, 26),
                    arr("a3", "ball", 112, 48, 144, 48),
                    arr("a4", "attack", 144, 52, 112, 52),
                ],
                "zones": [],
            },
        ], show_zones=False),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 6 & 8: Digging & Playing Defense (Partner Series / Four-Person)",
    },
    {
        "id": "ex-warmup-footwork-agility",
        "title": "Harlan Cohen Footwork & Defensive Agility Series",
        "summary": "Daily high-touch footwork warmup combining shuffle steps, crossover runs, split-steps, and quick setter/defender touches.",
        "instructions": "1. Line players in 2–3 lines along the attack line facing a coach or partner near the net.\n2. Coach points or tosses left, right, short, or deep.\n3. Player performs split-step -> fast shuffle or crossover run -> gets feet set behind the ball -> passes or sets cleanly back -> backpedals to starting cone.\n4. Run 45-second high-energy rounds per player, rotating quickly.",
        "coachingCues": [
            "Feet arrive BEFORE the ball arrives — stop and balance at contact.",
            "Keep hips low and eyes on the coach's hands/shoulders.",
            "Use crossover steps for balls more than two steps away."
        ],
        "commonMistakes": [
            "Reaching out with arms while feet stay glued to the floor.",
            "Standing tall between reps instead of holding athletic posture."
        ],
        "variations": {
            "easierForBronze": "Predictable left–right pattern with soft tosses and catch-pass rhythm.",
            "harderForOr": "Unpredictable coach tips and driven downballs requiring sprawl/dive recovery and instant transition."
        },
        "phase": "warmup",
        "targetSkills": ["defense", "set", "pass"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 10,
        "playersMin": 4,
        "playersOptimal": 10,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["6–10 volleyballs", "6 cones", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Split-Step & React",
                "tokens": [
                    tok("c1", "coach", "C", 82, 50), tok("ct1", "cart", "", 84, 34),
                    tok("p1", "playerA", "1", 46, 50), tok("p2", "playerA", "2", 26, 50),
                    tok("p3", "playerA", "3", 20, 50),
                    tok("cn1", "cone", "", 48, 24), tok("cn2", "cone", "", 48, 76),
                    tok("b1", "ball", "", 78, 50),
                ],
                "arrows": [
                    arr("a1", "ball", 78, 50, 50, 26),
                    arr("a2", "move", 46, 48, 48, 26),
                ],
                "zones": [],
            },
            {
                "id": "f2",
                "label": "Pass & Recover",
                "tokens": [
                    tok("c1", "coach", "C", 82, 50), tok("ct1", "cart", "", 84, 34),
                    tok("p1", "playerA", "1", 48, 26), tok("p2", "playerA", "2", 34, 50),
                    tok("p3", "playerA", "3", 24, 50),
                    tok("cn1", "cone", "", 48, 24), tok("cn2", "cone", "", 48, 76),
                    tok("b1", "ball", "", 52, 28),
                ],
                "arrows": [
                    arr("a1", "ball", 52, 28, 80, 48),
                    arr("a2", "move", 48, 30, 46, 50),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 3 & 6: Setting & Digging Footwork",
    },
    {
        "id": "ex-warmup-3-player-2-ball",
        "title": "Three Players, Two Balls Ball-Control Circuit",
        "summary": "Fast-paced 3-player warmup maximizing touches, communication, and visual tracking while moving between contacts.",
        "instructions": "1. Groups of 3: two tossers/feeders stand 3 meters apart facing one working passer 4 meters away.\n2. Feeder A tosses a ball -> worker passes back to Feeder A -> immediately shuffles to face Feeder B.\n3. Feeder B tosses a ball -> worker passes back to Feeder B -> shuffles back.\n4. Complete 10–15 quality contacts (or 30 seconds), then rotate worker.",
        "coachingCues": [
            "Beat the ball to the spot and finish balanced toward the feeder.",
            "Keep platform early and simple — absorb pace with the legs.",
            "Feeder calls 'HERE!' just before tossing to cue visual focus."
        ],
        "commonMistakes": [
            "Feeders tossing before the worker has finished the previous contact.",
            "Swinging arms up above shoulder height on short passes."
        ],
        "variations": {
            "easierForBronze": "Slow tempo tosses straight to midline; alternate forearm pass only.",
            "harderForOr": "Mix short tips and deep drives; require forearm pass on left and overhead set on right."
        },
        "phase": "warmup",
        "targetSkills": ["pass", "defense", "set"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 10,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["8 volleyballs (2 per group of 3)"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Feed Left -> Pass -> Shuffle Right",
                "tokens": [
                    tok("p1", "playerA", "W", 44, 34),
                    tok("f1", "playerB", "F1", 74, 24), tok("f2", "playerB", "F2", 74, 52),
                    tok("b1", "ball", "", 60, 28), tok("b2", "ball", "", 72, 54),
                    tok("p2", "playerA", "W2", 136, 66),
                    tok("f3", "playerB", "F3", 106, 52), tok("f4", "playerB", "F4", 106, 78),
                ],
                "arrows": [
                    arr("a1", "ball", 70, 24, 48, 34),
                    arr("a2", "move", 44, 38, 44, 52),
                ],
                "zones": [],
            },
        ], show_zones=False),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 2: Receiving Serves (Three Players, Two Balls)",
    },

    # ======================== SERVING (5) ========================
    {
        "id": "ex-serve-zone-targets",
        "title": "Serving at Zones & Targets (1–6 Precision)",
        "summary": "Develops consistent float or topspin serving accuracy by aiming at numbered court zones and target mats with progressive scoring.",
        "instructions": "1. Place target cones or mats in Zones 1, 5, 6, and short Zone 2/4 on both sides of the court.\n2. Split players into two serving groups behind opposite endlines (6 per side).\n3. Coach calls a target zone (e.g., 'Deep Zone 5' or 'Short Zone 2').\n4. Players serve 5 balls to that zone: 2 points for landing on/near target, 1 point for in-bounds in the zone, 0 for errors. Switch targets every 2 minutes.",
        "coachingCues": [
            "Consistent low, non-spinning toss directly in front of the hitting shoulder.",
            "Strike the center of the ball with a firm, open hand and punch straight toward the target.",
            "Step directly toward your target zone on the follow-through."
        ],
        "commonMistakes": [
            "Tossing too high or across the body midline.",
            "Dropping the hitting elbow below shoulder height.",
            "Rushing the serve without a repeatable pre-serve routine."
        ],
        "variations": {
            "easierForBronze": "Allow players to step 1–2 meters inside the endline until 7/10 serves cross cleanly, then back up to the line.",
            "harderForOr": "Require 3 consecutive hits on a target zone under a 60-second clock; missed serves reset the streak (Serving Pressure)."
        },
        "phase": "technical",
        "targetSkills": ["serve"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 15,
        "playersMin": 4,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "6 cones or target mats"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Target Zone Serving",
                "tokens": [
                    tok("s1", "playerA", "1", 8, 28), tok("s2", "playerA", "2", 8, 50), tok("s3", "playerA", "3", 8, 72),
                    tok("b1", "ball", "", 12, 28), tok("b2", "ball", "", 12, 72),
                    tok("cn1", "cone", "", 150, 24), tok("cn2", "cone", "", 150, 76), tok("cn3", "cone", "", 118, 50),
                    tok("p4", "playerB", "Sh", 170, 50),
                    tok("c1", "coach", "C", 90, 6),
                ],
                "arrows": [
                    arr("a1", "attack", 14, 28, 148, 24),
                    arr("a2", "attack", 14, 72, 148, 76),
                    arr("a3", "attack", 14, 50, 118, 50),
                ],
                "zones": [
                    zone("z1", 136, 14, 28, 24, "Z1", "rgba(234,179,8,0.22)"),
                    zone("z2", 136, 62, 28, 24, "Z5", "rgba(37,99,235,0.22)"),
                ],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA) & Kröger Volleyball Drills",
        "sourceChapter": "Ch. 1: Serving (Serving at Targets / 1.1–1.8 Aufschlag)",
    },
    {
        "id": "ex-serve-topspin-mechanics",
        "title": "Simplified Serve Toss & Contact Mechanics (Bronze)",
        "summary": "Foundational drill isolating repeatable toss placement, high elbow draw, and clean palm contact before moving to full-court serving.",
        "instructions": "1. Stage 1 (4 min): Partner stands on the attack line facing server across the net (6m distance). Practice toss-and-let-drop to verify the ball lands 30 cm in front of the lead foot every time.\n2. Stage 2 (5 min): Standing float/overhand contact over the net from the 3m–6m line: 'Elbow back -> Elbow forward -> Firm palm through the center.'\n3. Stage 3 (6 min): Step back 1 meter after every 3 consecutive successful serves until reaching the regulation 9m endline.",
        "coachingCues": [
            "Bow-and-arrow setup: hitting elbow high, opposite hand holding the ball steady.",
            "Toss to the exact height you will contact — no wasted arc.",
            "Keep wrist stiff for float serve; snap over the top for topspin."
        ],
        "commonMistakes": [
            "Swinging the arm sideways (roundhouse) instead of straight through the target.",
            "Tossing behind the head or too far forward, forcing an off-balance lunge."
        ],
        "variations": {
            "easierForBronze": "Start at 4m from the net with lighter volleyballs or lower net height if available.",
            "harderForOr": "Transition into 3-step jump-float or jump-topspin approach serves using the 3m line as takeoff reference (Kröger 1.2)."
        },
        "phase": "technical",
        "targetSkills": ["serve"],
        "recommendedSections": ["bronze", "silver"],
        "durationMinutes": 15,
        "playersMin": 4,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["6–12 volleyballs"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Short-to-Long Serve Progression",
                "tokens": [
                    tok("p1", "playerA", "1", 52, 24), tok("p2", "playerA", "2", 52, 50), tok("p3", "playerA", "3", 52, 76),
                    tok("p4", "playerB", "4", 128, 24), tok("p5", "playerB", "5", 128, 50), tok("p6", "playerB", "6", 128, 76),
                    tok("b1", "ball", "", 56, 24), tok("b2", "ball", "", 56, 50), tok("b3", "ball", "", 56, 76),
                    tok("c1", "coach", "C", 52, 8),
                ],
                "arrows": [
                    arr("a1", "ball", 58, 24, 124, 24),
                    arr("a2", "ball", 58, 50, 124, 50),
                    arr("a3", "ball", 58, 76, 124, 76),
                    arr("a4", "move", 48, 24, 14, 24),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Drills (Christian Kröger) & Volleyball: Steps to Success",
        "sourceChapter": "Kapitel 1: Aufschlag (1.1–1.2) & Step 1: Serving",
    },
    {
        "id": "ex-serve-pressure-clutch",
        "title": "Clutch Serving Pressure (24–24 Simulation)",
        "summary": "Competitive game-pressure serving drill simulating match-point focus while tracking team make-percentage.",
        "instructions": "1. Divide into 2 teams of up to 6 players at opposite endlines.\n2. Every player must step to the line, run their full pre-serve breathing routine, and serve into the coach's called seam or deep zone.\n3. Team Goal: Make 10 consecutive clean serves into the target half (or 20 total in-bounds with tough pace) without a net/out error.\n4. Any error resets the streak (or triggers 5 quick jump-touches for the team) to simulate endgame stress.",
        "coachingCues": [
            "Slow down your breathing before the whistle — control heart rate.",
            "Pick a specific small target (e.g., seam between zone 5 and 6), never 'just get it over'.",
            "Aggressive arm speed even under pressure."
        ],
        "commonMistakes": [
            "Decelerating the arm swing ('pushing' the ball) when nervous.",
            "Rushing onto the line right after a teammate's error."
        ],
        "variations": {
            "easierForBronze": "Target is anywhere inside the court; streak goal is 6 in a row.",
            "harderForOr": "Place live passers on the receiving side — serve only counts if passers fail to record a 3-point pass."
        },
        "phase": "game",
        "targetSkills": ["serve"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 12,
        "playersMin": 4,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart", "Whistle"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Match-Point Serve Queue",
                "tokens": [
                    tok("s1", "playerA", "1", 10, 50), tok("s2", "playerA", "2", 4, 42), tok("s3", "playerA", "3", 4, 58),
                    tok("p1", "playerB", "P5", 142, 72), tok("p2", "playerB", "P6", 146, 50), tok("p3", "playerB", "P1", 142, 28),
                    tok("b1", "ball", "", 14, 50), tok("c1", "coach", "C", 90, 8),
                ],
                "arrows": [
                    arr("a1", "attack", 16, 50, 142, 61),
                ],
                "zones": [
                    zone("z1", 132, 54, 24, 16, "Seam 5-6", "rgba(239,68,68,0.22)"),
                ],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 1: Serving (Serving Pressure & Stat-ing Servers)",
    },
    {
        "id": "ex-serve-pig-game",
        "title": "Serve P-I-G / Zone Knockout (Fun Accuracy Game)",
        "summary": "Fun, competitive serving game (like basketball H-O-R-S-E) that motivates Bronze and Silver players to call their spots and control serve trajectory.",
        "instructions": "1. Pair players (or form two teams of 4–6) along the same endline.\n2. Player/Team A announces a target zone or serve type (e.g., 'Short Zone 4' or 'Deep Zone 1').\n3. If Player A hits the called zone, Player B must match the exact same zone; if Player B misses, they receive a letter (P–I–G).\n4. If Player A misses, control passes to Player B to call the next shot.",
        "coachingCues": [
            "Visualize the flight path before tossing.",
            "Adjust contact force for short serves without changing your toss routine."
        ],
        "commonMistakes": [
            "Calling impossible shots that result in constant errors.",
            "Standing around cold while waiting — run 2–3 pairs simultaneously on both sides."
        ],
        "variations": {
            "easierForBronze": "Use large half-court zones (left/right/short/deep) and allow stepping inside the line.",
            "harderForOr": "Place cones inside zones; hitting a cone removes a letter."
        },
        "phase": "game",
        "targetSkills": ["serve"],
        "recommendedSections": ["bronze", "silver"],
        "durationMinutes": 10,
        "playersMin": 4,
        "playersOptimal": 10,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["8–12 volleyballs", "Cones to divide zones"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Called-Shot Serving",
                "tokens": [
                    tok("p1", "playerA", "A", 9, 38), tok("p2", "playerB", "B", 9, 62),
                    tok("b1", "ball", "", 13, 38),
                    tok("cn1", "cone", "", 122, 28), tok("cn2", "cone", "", 150, 74),
                ],
                "arrows": [
                    arr("a1", "ball", 15, 38, 122, 28),
                ],
                "zones": [
                    zone("z1", 110, 14, 26, 28, "Short Z2", "rgba(16,185,129,0.22)"),
                ],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 1: Serving (PIG)",
    },
    {
        "id": "ex-serve-ladder-challenge",
        "title": "Serve vs. Serve-Receive Ladder",
        "summary": "Head-to-head challenge pairing servers against passers to score both serving toughness and reception quality simultaneously.",
        "instructions": "1. Place 1–2 servers on Side A and 2–3 passers + 1 setter target on Side B.\n2. Play 10-serve rounds: Passers earn 3 points for a perfect pass to target, 2 points for playable pass inside 3m, 1 for high out-of-system pass, 0 for ace/overpass.\n3. Servers earn 2 points for an ace or 0-pass, 1 point for forcing a 1-pass, -1 for a missed serve.\n4. Track scores and rotate servers into passing every 10 serves.",
        "coachingCues": [
            "Passers: beat the float movement with early footwork and quiet midline platform.",
            "Servers: attack the passer's shoulders or force them to move forward/backward."
        ],
        "commonMistakes": [
            "Passers swinging arms on tough float serves instead of holding a steady angle.",
            "Not resetting cleanly between serves."
        ],
        "variations": {
            "easierForBronze": "Use a simplified 0–2 passing scale and coach-fed easy serves.",
            "harderForOr": "Require a live setter-to-hitter kill attempt off every 2- or 3-point pass."
        },
        "phase": "tactical",
        "targetSkills": ["serve", "pass"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 15,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart", "Scoreboard / clipboards"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Serve vs. Receive Scoring",
                "tokens": [
                    tok("s1", "playerB", "Sv1", 171, 34), tok("s2", "playerB", "Sv2", 171, 66),
                    tok("p1", "playerA", "P5", 34, 28), tok("p2", "playerA", "P6", 30, 50), tok("p3", "playerA", "P1", 34, 72),
                    tok("t1", "playerA", "S", 78, 60),
                    tok("b1", "ball", "", 167, 34), tok("c1", "coach", "C", 90, 6),
                ],
                "arrows": [
                    arr("a1", "attack", 165, 34, 38, 28),
                    arr("a2", "ball", 38, 28, 76, 60),
                ],
                "zones": [
                    zone("z1", 70, 50, 16, 18, "3-pt", "rgba(16,185,129,0.28)"),
                ],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 1 & 2: Serving & Receiving Serves (Serve-Receive Ladder)",
    },

    # ======================== PASSING / SERVE-RECEIVE (6) ========================
    {
        "id": "ex-pass-angle-drop-step",
        "title": "Platform Angles & Lateral Drop-Step Passing",
        "summary": "Teaches clean forearm platform formation, shoulder tilt ('drop the inside shoulder'), and passing balls outside the body midline.",
        "instructions": "1. Work in groups of 3: Tosser at net (Zone 3), Target at Zone 2/3, Passer at Zone 5 or 6.\n2. Tosser feeds 6 balls alternating midline, 1 step left, and 1 step right.\n3. Passer forms platform early, drops the shoulder closest to the target to angle the ball into the setter zone, and holds the finish for 1 second.\n4. After 6 reps, rotate Passer -> Target -> Tosser.",
        "coachingCues": [
            "Thumbs together and pointed down toward the floor to lock elbows straight.",
            "Drop the inside shoulder — let the angle do the work, don't swing.",
            "Keep head steady and watch the ball all the way onto the forearms."
        ],
        "commonMistakes": [
            "Bending elbows or separating hands at contact.",
            "Swinging arms upward past shoulder height, launching the ball over the net.",
            "Turning hips completely away from the server instead of tilting shoulders."
        ],
        "variations": {
            "easierForBronze": "Start with gentle underhand tosses directly to midline; target catches and gives immediate feedback.",
            "harderForOr": "Feed driven standing serves from across the net; track 0–3 passing average."
        },
        "phase": "technical",
        "targetSkills": ["pass"],
        "recommendedSections": ["bronze", "silver"],
        "durationMinutes": 15,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["8 volleyballs", "4 cones"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Angled Platform to Target",
                "tokens": [
                    tok("f1", "playerB", "F", 104, 28), tok("p1", "playerA", "P", 38, 28), tok("t1", "playerA", "T", 78, 56),
                    tok("f2", "playerB", "F2", 104, 72), tok("p2", "playerA", "P2", 38, 72), tok("t2", "playerA", "T2", 78, 44),
                    tok("b1", "ball", "", 98, 28), tok("c1", "coach", "C", 54, 8),
                ],
                "arrows": [
                    arr("a1", "ball", 98, 28, 42, 28),
                    arr("a2", "ball", 42, 28, 76, 56),
                ],
                "zones": [
                    zone("z1", 70, 48, 16, 16, "Target", "rgba(37,99,235,0.24)"),
                ],
            },
        ]),
        "sourceBook": "Volleyball: Steps to Success & Kröger Volleyball Drills",
        "sourceChapter": "Step 2: Passing & Kapitel 2: Annahme (2.1–2.4)",
    },
    {
        "id": "ex-pass-serve-receive-points",
        "title": "Receive Serve for Points (0–3 Quality Scoring)",
        "summary": "Teaches passers to recognize and produce high-quality 3-point passes into the setter target zone under live serving.",
        "instructions": "1. Place 3 passers in serve-receive (Zones 5, 6, 1) and 1 setter/target in Zone 2/3; remaining players serve from the opposite endline (and rotate in).\n2. Coach scores every pass out loud: 3 pts = setter takes 1 step or less inside target box; 2 pts = setter can set two attackers; 1 pt = high out-of-system ball; 0 pts = ace/unplayable.\n3. Passers aim to reach 21 points in 10 serves (2.1+ average), then rotate with servers.",
        "coachingCues": [
            "Communicate early on seams: 'MINE!' or 'YOU!' — passer with ball on their left takes the seam.",
            "High arc gives your setter time to arrive cleanly.",
            "Reset mentally immediately after a 0-point pass."
        ],
        "commonMistakes": [
            "Two passers hesitating on a ball down the seam between Zone 5 and Zone 6.",
            "Passing tight on top of the net (unhittable overpass)."
        ],
        "variations": {
            "easierForBronze": "Use a 4- or 5-player W-formation and coach-served float balls; goal is 15 points in 10 serves.",
            "harderForOr": "Use 3-passer formation against aggressive jump-float and topspin servers; require 23 points in 10 serves."
        },
        "phase": "tactical",
        "targetSkills": ["pass", "serve"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 15,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart", "2 cones marking target box"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "3-Passer Serve Receive",
                "tokens": [
                    tok("p5", "playerA", "P5", 36, 26), tok("p6", "playerA", "P6", 32, 50), tok("p1", "playerA", "P1", 36, 74),
                    tok("s", "playerA", "S", 78, 60),
                    tok("sv1", "playerB", "Sv1", 170, 32), tok("sv2", "playerB", "Sv2", 170, 68),
                    tok("b1", "ball", "", 166, 32), tok("c1", "coach", "C", 90, 6),
                ],
                "arrows": [
                    arr("a1", "attack", 164, 32, 36, 50),
                    arr("a2", "ball", 36, 50, 76, 60),
                ],
                "zones": [
                    zone("z1", 70, 48, 16, 20, "3-Pt Box", "rgba(16,185,129,0.26)"),
                ],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 7: Playing Offense (Receive Serve for Points)",
    },
    {
        "id": "ex-pass-six-vs-six-servers",
        "title": "Six Servers vs. Six Passers (Seam & Short/Deep Control)",
        "summary": "High-volume team serve-receive drill exposing all 6 players to rapid short, deep, and seam serves.",
        "instructions": "1. Put 6 players on Side A in full serve-receive alignment and 6 servers on Side B with balls.\n2. Servers serve one after another every 4–5 seconds (mix short serves near 3m line and deep serves to corners).\n3. Receiving team passes to the setter target who catches/clears the ball; after 12 serves, teams switch roles.\n4. Track total playable passes (2+ and 3-point passes) per team.",
        "coachingCues": [
            "Call 'SHORT!' immediately if the serve drops off the net tape.",
            "Front-row players stay ready to step back for short serves.",
            "Keep eyes on the server's hand contact, not just the ball flight."
        ],
        "commonMistakes": [
            "Passers standing too deep and letting short serves drop untouched.",
            "Failing to call seams loudly in a noisy gym."
        ],
        "variations": {
            "easierForBronze": "Slow the serve interval to 8 seconds and use W-formation.",
            "harderForOr": "Play out the first attack live (Receive -> Set -> Attack into empty court targets)."
        },
        "phase": "tactical",
        "targetSkills": ["pass", "serve"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 15,
        "playersMin": 8,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "6 vs 6 Serve Receive Wave",
                "tokens": [
                    tok("p4", "playerA", "4", 66, 26), tok("p3", "playerA", "3", 78, 52), tok("p2", "playerA", "2", 66, 74),
                    tok("p5", "playerA", "5", 34, 24), tok("p6", "playerA", "6", 30, 50), tok("p1", "playerA", "1", 34, 76),
                    tok("s1", "playerB", "S1", 170, 22), tok("s2", "playerB", "S2", 170, 38), tok("s3", "playerB", "S3", 170, 54),
                    tok("s4", "playerB", "S4", 170, 70), tok("b1", "ball", "", 166, 22),
                ],
                "arrows": [
                    arr("a1", "attack", 164, 22, 66, 26),
                    arr("a2", "ball", 66, 26, 78, 52),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 2: Receiving Serves (Six Servers Versus Six Passers)",
    },
    {
        "id": "ex-pass-endurance-passing",
        "title": "Endurance Movement Passing (Short–Deep–Lateral)",
        "summary": "Builds passing consistency under mild fatigue while forcing dynamic forward, backward, and lateral footwork.",
        "instructions": "1. One passer starts in Zone 6; two coaches/feeders stand at the net (one Zone 4, one Zone 2) with a target in Zone 2/3.\n2. Feeders alternate tossing 8–10 consecutive balls: deep corner -> short tip at 3m line -> opposite deep corner -> quick drive at chest.\n3. Passer must touch back to center cone between reps and deliver every pass high to target.\n4. Rotate passer after 8–10 quality passes (keep 2 courts/halves active for 12 players).",
        "coachingCues": [
            "Stay low through transitions — don't pop straight up when running forward.",
            "Cushion short balls with soft legs; drive through deep balls.",
            "Keep breathing and talk through fatigue."
        ],
        "commonMistakes": [
            "Lunging off-balance on short tips instead of taking two quick steps.",
            "Dropping focus on reps 7–10 when legs get heavy."
        ],
        "variations": {
            "easierForBronze": "6 slower tosses with predictable short/deep pattern.",
            "harderForOr": "12 rapid balls including driven downballs requiring emergency pancake/sprawl digs."
        },
        "phase": "technical",
        "targetSkills": ["pass", "defense"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 12,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart", "2 center cones"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Short & Deep Pursuit",
                "tokens": [
                    tok("p1", "playerA", "P", 36, 50), tok("t1", "playerA", "T", 78, 60),
                    tok("c1", "coach", "C", 86, 26), tok("f1", "playerB", "F", 86, 74),
                    tok("cn1", "cone", "", 36, 50), tok("b1", "ball", "", 82, 26),
                ],
                "arrows": [
                    arr("a1", "ball", 82, 26, 62, 34),
                    arr("a2", "move", 38, 48, 60, 36),
                    arr("a3", "ball", 62, 34, 76, 58),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 2: Receiving Serves (Endurance Passing)",
    },
    {
        "id": "ex-pass-w-formation-bronze",
        "title": "W-Formation Serve-Receive & Free-Ball Transition (Bronze)",
        "summary": "Teaches Bronze-level players clear spatial responsibility in a 5-passer W-formation and smooth transition to pass-set-hit.",
        "instructions": "1. Place Setter at Zone 3 near the net and 5 passers in a W shape (Front-left & Front-right near 3m line, Back-left/center/right deeper).\n2. Coach or server sends easy float serves or high free balls into different gaps of the W.\n3. Passers call 'MINE!', pass high to the Setter in Zone 3, and the two front-row wing players step back to attack/send a controlled ball over the net.\n4. Rotate clockwise every 5 serves so every player practices all positions.",
        "coachingCues": [
            "Hold your W spacing — look at your two neighbors so no gaps open.",
            "Pass HIGH to Zone 3 so the setter never has to dive.",
            "Always aim for 3 contacts: Pass -> Set -> Attack/Send."
        ],
        "commonMistakes": [
            "Front-row players drifting too close to the net and leaving the middle wide open.",
            "Sending the ball over on the 1st or 2nd contact instead of building 3 touches."
        ],
        "variations": {
            "easierForBronze": "Coach tosses free balls from across the net; setter catches and tosses a high set to the hitter.",
            "harderForOr": "Transition into a 3-passer serve-receive with setter penetrating from back row (5-1)."
        },
        "phase": "tactical",
        "targetSkills": ["pass", "set"],
        "recommendedSections": ["bronze"],
        "durationMinutes": 15,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["8–12 volleyballs", "5 floor markers/cones (optional)"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "W-Formation Alignment",
                "tokens": [
                    tok("s", "playerA", "S", 80, 50),
                    tok("p4", "playerA", "4", 60, 24), tok("p2", "playerA", "2", 60, 76),
                    tok("p5", "playerA", "5", 32, 26), tok("p6", "playerA", "6", 46, 50), tok("p1", "playerA", "1", 32, 74),
                    tok("c1", "coach", "C", 136, 50), tok("b1", "ball", "", 132, 50),
                ],
                "arrows": [
                    arr("a1", "ball", 130, 50, 48, 50),
                    arr("a2", "ball", 48, 50, 78, 50),
                    arr("a3", "ball", 78, 50, 72, 22),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Coaching Youth Volleyball & Rookie Coaches Volleyball Guide",
        "sourceChapter": "Unit 8: Team Alignments & Transitions",
    },
    {
        "id": "ex-pass-receive-attack-cover",
        "title": "Receive Serve, Attack, and Hitter Coverage",
        "summary": "Connects serve-receive directly to approach footwork, live attacking, and disciplined 3-player hitter coverage.",
        "instructions": "1. Set up a full 6-player receive unit (Setter + 3 passers + 2 front-row attackers) vs. servers and 1–2 blockers on the opposite side.\n2. Server serves -> Passers deliver to Setter -> Setter sets Zone 4 or Zone 2 -> Attacker swings against the block.\n3. As the attacker jumps, all non-hitting teammates sprint into a tight coverage semicircle 2–3m behind the hitter.\n4. Coach occasionally tosses a blocked rebound ball immediately after the swing to test coverage awareness!",
        "coachingCues": [
            "Passers: pass first, then immediately transition into your approach or coverage spot.",
            "Coverage players: hips low, hands ready, eyes on the blocker's hands.",
            "Call 'COVER!' as the ball leaves the setter's hands."
        ],
        "commonMistakes": [
            "Passers standing upright and watching their teammate spike without moving to cover.",
            "Hitter approaching too early before seeing the pass height."
        ],
        "variations": {
            "easierForBronze": "No live blocker — coach stands on a box or holds a blocking pad so coverage is easy to visualize.",
            "harderForOr": "Live double block + full 6v6 rally played to completion after the first contact."
        },
        "phase": "tactical",
        "targetSkills": ["pass", "spike", "defense"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 20,
        "playersMin": 8,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Serve Receive -> Set Outside",
                "tokens": [
                    tok("s", "playerA", "S", 78, 60),
                    tok("oh", "playerA", "OH", 56, 20), tok("mb", "playerA", "MB", 62, 50),
                    tok("p5", "playerA", "L", 34, 28), tok("p6", "playerA", "P6", 30, 50), tok("p1", "playerA", "P1", 34, 72),
                    tok("bl1", "playerB", "B1", 96, 26), tok("bl2", "playerB", "B2", 96, 42),
                    tok("sv", "playerB", "Sv", 170, 50), tok("b1", "ball", "", 166, 50),
                ],
                "arrows": [
                    arr("a1", "attack", 164, 50, 36, 28),
                    arr("a2", "ball", 36, 28, 76, 60),
                    arr("a3", "ball", 76, 60, 80, 18),
                ],
                "zones": [],
            },
            {
                "id": "f2",
                "label": "Attack & Tight Coverage Arc",
                "tokens": [
                    tok("s", "playerA", "S", 68, 42),
                    tok("oh", "playerA", "OH", 80, 18), tok("mb", "playerA", "MB", 70, 30),
                    tok("p5", "playerA", "L", 54, 26), tok("p6", "playerA", "P6", 46, 44), tok("p1", "playerA", "P1", 40, 62),
                    tok("bl1", "playerB", "B1", 96, 20), tok("bl2", "playerB", "B2", 96, 28),
                    tok("sv", "playerB", "D", 142, 60), tok("b1", "ball", "", 84, 18),
                ],
                "arrows": [
                    arr("a1", "attack", 84, 18, 140, 66),
                    arr("a2", "move", 36, 28, 54, 26),
                    arr("a3", "move", 76, 60, 68, 42),
                ],
                "zones": [
                    zone("z1", 50, 18, 24, 28, "Cover", "rgba(245,158,11,0.22)"),
                ],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 7: Playing Offense (Receive Serve, Attack, and Cover)",
    },

    # ======================== SETTING (5) ========================
    {
        "id": "ex-set-triangle-hands",
        "title": "High-Hands Triangle Setting & Square-Up",
        "summary": "Develops clean hand shape, forehead contact point, right-foot-forward finish, and consistent high outside sets.",
        "instructions": "1. Work in triangles of 3 on each court half: Tosser (Zone 6), Setter (Zone 2/3), Target/Catcher (Zone 4).\n2. Tosser sends a high arc pass to the Setter's target zone (vary slightly left/right/short).\n3. Setter sprints to get under the ball early, squares hips and shoulders toward Zone 4 (right foot slightly ahead), contacts above the forehead with big soft hands, and extends arms/legs smoothly to the target.\n4. Complete 8 sets then rotate roles.",
        "coachingCues": [
            "Beat the ball to the spot — set with your feet first, then your hands.",
            "Shape your hands like the ball above your forehead; look through the window.",
            "Right foot forward, square shoulders to the left antenna, finish like Superman."
        ],
        "commonMistakes": [
            "Contacting the ball down at chest height (double-contact risk).",
            "Drifting sideways while setting instead of planting feet.",
            "Slapping the ball with flat palms instead of absorbing with all ten fingers."
        ],
        "variations": {
            "easierForBronze": "Start with catch-and-push overhead throws to feel the forehead contact window before live setting.",
            "harderForOr": "Mix front sets (Zone 4), back sets (Zone 2), and quick 1-tempo middle sets called by coach hand signals."
        },
        "phase": "technical",
        "targetSkills": ["set"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 15,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["8 volleyballs", "2 target cones/hoops at Zone 4"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Pass -> Square Up -> Set Zone 4",
                "tokens": [
                    tok("f1", "playerA", "P", 38, 52), tok("s1", "playerA", "S", 78, 58), tok("t1", "playerA", "OH", 78, 18),
                    tok("b1", "ball", "", 42, 52),
                    tok("f2", "playerB", "P2", 142, 48), tok("s2", "playerB", "S2", 102, 42), tok("t2", "playerB", "OH2", 102, 82),
                    tok("c1", "coach", "C", 90, 6),
                ],
                "arrows": [
                    arr("a1", "ball", 42, 52, 76, 58),
                    arr("a2", "ball", 78, 56, 78, 20),
                ],
                "zones": [
                    zone("z1", 72, 12, 16, 14, "Set Box", "rgba(37,99,235,0.25)"),
                ],
            },
        ]),
        "sourceBook": "Volleyball: Steps to Success & Kröger Volleyball Drills",
        "sourceChapter": "Step 3: Setting & Kapitel 3: Zuspiel (3.1–3.6)",
    },
    {
        "id": "ex-set-location-reps",
        "title": "Setter Location Repetitions (Front, Back & Pipe)",
        "summary": "High-volume precision setting drill targeting consistent tempo and distance off the net to Zone 4, Zone 2, and Zone 6 pipe.",
        "instructions": "1. Setter starts at the net (Zone 2/3); passer/coach feeds passes from Zone 5/6; targets stand in Zone 4 (outside), Zone 2 (opposite), and Zone 6 (pipe).\n2. Setter delivers 5 consecutive sets to Zone 4 (0.8m off net, 1m inside antenna), then 5 back-sets to Zone 2, then 5 high-tempo balls to Zone 6.\n3. Targets grade each set ('Good' if catchable without reaching over the net or stepping back past 3m).\n4. Switch setters every 15 reps.",
        "coachingCues": [
            "Keep neutral posture until contact so blockers cannot read front vs. back set.",
            "Consistent distance off the net (~1m) lets hitters take a full swing.",
            "Use leg drive on back sets — push hips up and forward."
        ],
        "commonMistakes": [
            "Arching the back too early and telegraphing the back set.",
            "Setting too tight into the net where hitters get roofed."
        ],
        "variations": {
            "easierForBronze": "Focus exclusively on high Zone 4 outside sets from ideal passes.",
            "harderForOr": "Feed imperfect passes (2m–4m off the net) and require jump-setting on ideal passes."
        },
        "phase": "technical",
        "targetSkills": ["set"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 15,
        "playersMin": 5,
        "playersOptimal": 10,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Multi-Location Setting Targets",
                "tokens": [
                    tok("c1", "coach", "C", 38, 44), tok("ct1", "cart", "", 30, 44),
                    tok("s", "playerA", "S", 78, 56),
                    tok("t4", "playerA", "Z4", 78, 18), tok("t2", "playerA", "Z2", 78, 82), tok("t6", "playerA", "Pipe", 60, 50),
                    tok("b1", "ball", "", 42, 46),
                ],
                "arrows": [
                    arr("a1", "ball", 42, 46, 76, 56),
                    arr("a2", "ball", 78, 54, 78, 20),
                    arr("a3", "ball", 78, 58, 78, 80),
                    arr("a4", "ball", 76, 56, 62, 50),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 3: Setting (Location Repetitions)",
    },
    {
        "id": "ex-set-3v3-backcourt",
        "title": "3-vs-3 Backcourt Out-of-System Setting Game",
        "summary": "Competitive small-sided game forcing non-setters and backcourt players to deliver high, hittable out-of-system sets from behind the 3m line.",
        "instructions": "1. Play 3v3 on a full-length narrowed court (or full court with 6 players per side rotating 3-in/3-out).\n2. All attacks must be taken from behind the 3m attack line (or controlled downballs) — forcing constant digging and out-of-system second-ball setting.\n3. Rule: The second contact MUST be a high, hittable set inside the 3m zone (bonus point if the team scores off a clean 3-contact play).\n4. Play games to 15 points.",
        "coachingCues": [
            "When out of system, set high and 1.5–2 meters off the net — safety first!",
            "Call 'HELP!' immediately if the setter takes the first ball.",
            "Face your hitter before setting even when using a forearm bump-set."
        ],
        "commonMistakes": [
            "Setting the ball across the net or too tight on out-of-system plays.",
            "Everyone watching the ball when the setter digs the first contact."
        ],
        "variations": {
            "easierForBronze": "Play 4v4 with free-ball tosses over the net and allow catch-pause if needed to build 3-contact habits.",
            "harderForOr": "Require live back-row jump attacks from behind the 3m line; error on 2nd contact gives opponent 2 points."
        },
        "phase": "game",
        "targetSkills": ["set", "defense", "pass"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 15,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["6 volleyballs", "Scoreboard"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "3v3 Backcourt Setting Rally",
                "tokens": [
                    tok("a1", "playerA", "1", 34, 28), tok("a2", "playerA", "2", 42, 50), tok("a3", "playerA", "3", 34, 72),
                    tok("b1", "playerB", "4", 146, 28), tok("b2", "playerB", "5", 138, 50), tok("b3", "playerB", "6", 146, 72),
                    tok("ball", "ball", "", 46, 50),
                ],
                "arrows": [
                    arr("ar1", "ball", 36, 70, 44, 52),
                    arr("ar2", "ball", 44, 50, 56, 26),
                    arr("ar3", "attack", 58, 26, 144, 70),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 3: Setting (Three-Versus-Three Backcourt)",
    },
    {
        "id": "ex-set-decision-making",
        "title": "Setter Decision-Making vs. Live Middle Blocker",
        "summary": "Trains Silver and Or setters to read the opponent's middle blocker in the last split-second and set against the grain to create 1-on-1 seams.",
        "instructions": "1. Offense side: Setter + 3 attackers (Zone 4 OH, Zone 3 MB, Zone 2 OPP) + Passer.\n2. Defense side: 1 Middle Blocker (who commits early left, middle, or right on coach's silent cue) + 2 defenders.\n3. Coach feeds a pass -> Setter reads the MB's first step while moving to the ball -> sets the open 1-on-1 hitter.\n4. Score 2 points for a kill against a single/no block, 1 point for a kill vs. double block.",
        "coachingCues": [
            "Glance at the opposing MB before the pass arrives — then watch the ball cleanly.",
            "Keep your quick middle threat alive on every 3-point pass to hold the blocker.",
            "Make decisive choices; a clean high set beats a late hesitant trick set."
        ],
        "commonMistakes": [
            "Deciding where to set before seeing the pass quality or blocker shift.",
            "Setting the middle when the pass pulls the setter past the 3m line."
        ],
        "variations": {
            "easierForBronze": "Use 2 attackers (Zone 4 & Zone 2) and coach holds up left/right hand across the net so setter reads a simple visual cue.",
            "harderForOr": "Full 3-blocker front row + live serve-receive entry."
        },
        "phase": "tactical",
        "targetSkills": ["set", "spike", "block"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 15,
        "playersMin": 7,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Read Opponent Blocker -> Set Open Pin",
                "tokens": [
                    tok("s", "playerA", "S", 78, 58),
                    tok("oh", "playerA", "OH", 60, 18), tok("mb", "playerA", "MB", 68, 46), tok("opp", "playerA", "OP", 62, 80),
                    tok("p", "playerA", "L", 36, 48),
                    tok("bmb", "playerB", "MB", 96, 36), tok("d1", "playerB", "D1", 142, 30), tok("d2", "playerB", "D2", 142, 70),
                    tok("c1", "coach", "C", 90, 6), tok("ball", "ball", "", 78, 58),
                ],
                "arrows": [
                    arr("a1", "move", 96, 48, 96, 26),
                    arr("a2", "ball", 78, 58, 78, 80),
                    arr("a3", "attack", 78, 80, 140, 32),
                ],
                "zones": [
                    zone("z1", 72, 74, 16, 14, "1-on-0", "rgba(16,185,129,0.26)"),
                ],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA) & Thinking Volleyball",
        "sourceChapter": "Ch. 3: Offense Versus Defense & Ch. 6: Blueprint for Offense",
    },
    {
        "id": "ex-set-penetration-transition",
        "title": "Back-Row Setter Penetration & Transition Footwork",
        "summary": "Drills the setter's sprint from Zone 1/6/5 to the Zone 2/3 target box on serve-receive and rapid transition from defense to setting.",
        "instructions": "1. Place Setter in Zone 1 (back-right) in Rotation 1 stack behind the Zone 2 front-row player.\n2. At the moment of server contact, Setter sprints smoothly to Zone 2/3 target box, squares up facing Zone 4, and sets an outside or middle hitter.\n3. Immediately after setting, Setter transitions to Zone 1 defense -> Coach slaps a ball -> Defender digs -> Setter sprints back in to set transition ball #2.\n4. Repeat 5 two-ball combos per setter.",
        "coachingCues": [
            "Stay legal on overlap until the server's hand contacts the ball, then explode.",
            "Stop your momentum BEFORE the ball arrives — no drifting toward the sideline.",
            "After setting, immediately cover your hitter, then release to base defense."
        ],
        "commonMistakes": [
            "Leaving early and committing an overlap fault.",
            "Running into the net while trying to chase a tight pass."
        ],
        "variations": {
            "easierForBronze": "Skip overlap stack; focus on starting at Zone 1 base and sprinting to target on a coach's toss.",
            "harderForOr": "Run all 3 back-row setter rotations (Rotations 1, 6, and 5) against live servers."
        },
        "phase": "tactical",
        "targetSkills": ["set", "defense"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 15,
        "playersMin": 6,
        "playersOptimal": 10,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["10 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Rotation 1 Penetration",
                "tokens": [
                    tok("s", "playerA", "S", 52, 78),
                    tok("p5", "playerA", "P5", 34, 28), tok("p6", "playerA", "P6", 30, 50), tok("p1", "playerA", "P1", 34, 72),
                    tok("oh", "playerA", "OH", 56, 20),
                    tok("sv", "playerB", "Sv", 170, 50), tok("b1", "ball", "", 166, 50),
                ],
                "arrows": [
                    arr("a1", "move", 52, 76, 78, 60),
                    arr("a2", "attack", 164, 50, 34, 50),
                ],
                "zones": [],
            },
            {
                "id": "f2",
                "label": "Square & Set Outside",
                "tokens": [
                    tok("s", "playerA", "S", 78, 60),
                    tok("p5", "playerA", "P5", 34, 28), tok("p6", "playerA", "P6", 30, 50), tok("p1", "playerA", "P1", 34, 72),
                    tok("oh", "playerA", "OH", 78, 18),
                    tok("sv", "playerB", "D", 140, 50), tok("b1", "ball", "", 78, 56),
                ],
                "arrows": [
                    arr("a1", "ball", 78, 56, 78, 20),
                    arr("a2", "move", 58, 20, 76, 18),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Coaching Volleyball Technical and Tactical Skills (ASEP)",
        "sourceChapter": "Ch. 5: Offensive Tactical Skills (5-1 System)",
    },

    # ======================== ATTACKING / SPIKE (6) ========================
    {
        "id": "ex-spike-3step-approach",
        "title": "3-Step Approach Footwork & Arm-Swing Mechanics (Bronze)",
        "summary": "Teaches explosive 3-step spiking rhythm (Left–Right–Left for right-handers), upward arm drive, high elbow draw, and snapping over the ball.",
        "instructions": "1. Stage 1 (5 min, no ball): Line players along the 3m line. Practice slow-to-fast 3-step approach: Step 1 (directional Left), Step 2 (big explosive Right + arms swing back), Step 3 (Left closes & blocks forward momentum upward). Land balanced on two feet.\n2. Stage 2 (5 min, You Go I Throw): Coach tosses a consistent high arc ball 1m off the net; player times their 3-step approach to catch the ball at peak reach with two hands, then progresses to open-hand topspin swings.\n3. Stage 3 (5 min): Hit cross-court into Zone 5/6 cones.",
        "coachingCues": [
            "Slow... FAST-FAST! Small first step, explosive last two steps.",
            "Keep the ball slightly in FRONT of your hitting shoulder — never let it drift behind your head.",
            "Draw hitting elbow high like pulling a bowstring, then snap wrist over the top."
        ],
        "commonMistakes": [
            "Starting the approach too early and jumping underneath the ball.",
            "Broad-jumping forward into the net instead of converting momentum vertically.",
            "Dropping the non-hitting (guide) arm too late or swinging with a bent elbow."
        ],
        "variations": {
            "easierForBronze": "Start with standing topspin hits against a wall or coach-tossed high balls 1.5m off the net.",
            "harderForOr": "Progress to 4-step approaches off live setter feeds targeting line vs. sharp cross-court cones."
        },
        "phase": "technical",
        "targetSkills": ["spike"],
        "recommendedSections": ["bronze", "silver"],
        "durationMinutes": 15,
        "playersMin": 4,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart", "2 target cones"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "3-Step Approach Timing (You Go, I Throw)",
                "tokens": [
                    tok("oh1", "playerA", "1", 56, 18), tok("oh2", "playerA", "2", 44, 18), tok("oh3", "playerA", "3", 34, 18),
                    tok("c1", "coach", "C", 78, 48), tok("ct1", "cart", "", 72, 60),
                    tok("cn1", "cone", "", 144, 68), tok("p4", "playerB", "Sh", 156, 56),
                    tok("b1", "ball", "", 78, 44),
                ],
                "arrows": [
                    arr("a1", "ball", 78, 44, 80, 18),
                    arr("a2", "move", 58, 18, 78, 18),
                    arr("a3", "attack", 82, 18, 144, 68),
                ],
                "zones": [
                    zone("z1", 132, 56, 26, 24, "Cross", "rgba(239,68,68,0.22)"),
                ],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA) & Volleyball: Steps to Success",
        "sourceChapter": "Ch. 4: Attacking (You Go, I Throw) & Step 4: Attacking",
    },
    {
        "id": "ex-spike-line-cross-shots",
        "title": "Pin Hitting: Cross-Court, Line & Roll-Shot Control",
        "summary": "Builds shot-selection repertoire for Outside (Zone 4) and Opposite (Zone 2) hitters to beat a set block with power or off-speed placement.",
        "instructions": "1. Set up hitting lines at Zone 4 and Zone 2 with 1–2 setters and target zones deep line (Zone 1), deep cross (Zone 5), and short campfire/tip behind the block.\n2. Round 1 (5 min): High-velocity cross-court swings through thumb-neutral finish.\n3. Round 2 (5 min): Thumb-down or hip-open line swings along the sideline.\n4. Round 3 (5 min): Coach calls 'LINE!', 'CROSS!', or 'TIP!' while the ball is in the air — hitter executes with identical approach speed to disguise the shot.",
        "coachingCues": [
            "Approach outside the sideline so you see the entire court and block.",
            "Identical fast approach on tips and roll-shots — disguise until contact.",
            "Hit high off the top of the blocker's hands when trapped tight."
        ],
        "commonMistakes": [
            "Slowing down the approach when planning a tip (telegraphing to defenders).",
            "Closing hips too early so the line shot becomes impossible."
        ],
        "variations": {
            "easierForBronze": "Remove the live mid-air call; let players pick 5 cross then 5 line reps with high sets.",
            "harderForOr": "Add a live double-block that intentionally takes away either line or cross — hitter must read the block."
        },
        "phase": "technical",
        "targetSkills": ["spike", "set"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 15,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart", "4 target cones"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Disguised Shot Selection",
                "tokens": [
                    tok("s", "playerA", "S", 78, 56),
                    tok("oh", "playerA", "OH", 60, 14), tok("op", "playerA", "OP", 60, 86),
                    tok("b1", "playerB", "B", 96, 24), tok("d1", "playerB", "D", 142, 50),
                    tok("c1", "coach", "C", 50, 50), tok("ball", "ball", "", 78, 52),
                ],
                "arrows": [
                    arr("a1", "ball", 78, 52, 80, 18),
                    arr("a2", "attack", 82, 18, 150, 20),
                    arr("a3", "attack", 82, 18, 144, 74),
                    arr("a4", "ball", 82, 18, 112, 34),
                ],
                "zones": [
                    zone("z1", 136, 12, 26, 18, "Line", "rgba(37,99,235,0.22)"),
                    zone("z2", 132, 62, 28, 24, "Cross", "rgba(239,68,68,0.22)"),
                ],
            },
        ]),
        "sourceBook": "Volleyball Drills (Christian Kröger) & AVCA Skills & Drills",
        "sourceChapter": "Kapitel 4: Angriff (4.5–4.10) & Ch. 4: Attacking",
    },
    {
        "id": "ex-spike-incoming-transition",
        "title": "Incoming! (Pass–Transition–Attack Timing)",
        "summary": "Trains outside and right-side hitters to track an incoming ball, pass or dig it cleanly, peel off the net, and launch a balanced approach.",
        "instructions": "1. Hitter starts at Zone 4 defensive/receive spot; Setter waits at Zone 2/3; Coach stands across the net with balls.\n2. Coach hits a driven free ball or downball at the hitter -> Hitter passes cleanly to Setter -> immediately sprints outside the 3m line to open up.\n3. Setter delivers an outside set -> Hitter runs full 3-step approach and attacks cross or line.\n4. Run 2 lines (Zone 4 and Zone 2) so all 12 players get high rep volume.",
        "coachingCues": [
            "Finish your pass first, THEN peel out fast behind the 3m line.",
            "Wait until the ball reaches the setter's hands before starting Step 1.",
            "Keep your body open to the setter as you transition off the net."
        ],
        "commonMistakes": [
            "Running straight toward the net right after passing (crowding the set).",
            "Rushing the pass because you are already thinking about hitting."
        ],
        "variations": {
            "easierForBronze": "Coach tosses easy rainbow free balls; setter delivers a high moonball set so hitter has plenty of time.",
            "harderForOr": "Coach hits hard driven spikes at the hitter to force defensive dig-to-transition kills against a live blocker."
        },
        "phase": "tactical",
        "targetSkills": ["spike", "pass", "defense"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 15,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Pass & Peel Back to 3m",
                "tokens": [
                    tok("oh", "playerA", "OH", 46, 26), tok("s", "playerA", "S", 78, 56),
                    tok("c1", "coach", "C", 118, 48), tok("ct1", "cart", "", 126, 48),
                    tok("b1", "ball", "", 114, 46),
                ],
                "arrows": [
                    arr("a1", "attack", 112, 46, 48, 26),
                    arr("a2", "ball", 48, 26, 76, 56),
                    arr("a3", "move", 46, 24, 58, 12),
                ],
                "zones": [],
            },
            {
                "id": "f2",
                "label": "Approach & Attack",
                "tokens": [
                    tok("oh", "playerA", "OH", 78, 18), tok("s", "playerA", "S", 78, 56),
                    tok("c1", "coach", "C", 118, 48), tok("ct1", "cart", "", 126, 48),
                    tok("b1", "ball", "", 80, 18),
                ],
                "arrows": [
                    arr("a1", "move", 58, 12, 78, 18),
                    arr("a2", "ball", 78, 54, 78, 20),
                    arr("a3", "attack", 82, 18, 148, 70),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 4: Attacking (Incoming)",
    },
    {
        "id": "ex-spike-quick-middle-combo",
        "title": "Serve-Receive with Quick Middle & 3-Option Attack (Or)",
        "summary": "Develops 1-tempo quick middle timing alongside outside and opposite options to stress opposing blockers.",
        "instructions": "1. Line up 3 passers, 1 setter, and 3 front-row attackers (OH, MB, OPP) against live servers and 2 blockers.\n2. On any 3-point pass, the Middle Blocker must be in the air as the ball hits the setter's hands (quick 1-tempo in front or gap).\n3. Setter feeds MB on 50% of 3-point passes and pushes fast tempo to OH/OPP on the other 50%.\n4. Track team side-out percentage across 15 serves.",
        "coachingCues": [
            "MB: transition off the net to 3m line fast, be available on EVERY playable pass.",
            "Hand up early and snap the wrist fast on the 1-tempo — hit the gaps left or right of the opposing MB.",
            "Pin hitters: keep spacing wide to stretch the opponent's double block."
        ],
        "commonMistakes": [
            "MB jumping too late (when the set is already in the air).",
            "MB drifting directly in front of the setter and jamming the setting space."
        ],
        "variations": {
            "easierForBronze": "Run middle attack off a coach toss (no serve) with a medium 2-tempo set.",
            "harderForOr": "Add a back-row Zone 6 pipe as a 4th attacking option on perfect passes."
        },
        "phase": "tactical",
        "targetSkills": ["spike", "set", "pass"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 20,
        "playersMin": 8,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "3-Option Quick Offense",
                "tokens": [
                    tok("s", "playerA", "S", 78, 58),
                    tok("oh", "playerA", "OH", 58, 16), tok("mb", "playerA", "MB", 64, 48), tok("op", "playerA", "OP", 58, 84),
                    tok("l", "playerA", "L", 34, 30), tok("p6", "playerA", "P6", 30, 52),
                    tok("b1", "playerB", "B1", 96, 30), tok("b2", "playerB", "B2", 96, 50), tok("sv", "playerB", "Sv", 170, 50),
                    tok("ball", "ball", "", 78, 56),
                ],
                "arrows": [
                    arr("a1", "move", 64, 48, 80, 48),
                    arr("a2", "ball", 78, 56, 80, 48),
                    arr("a3", "attack", 82, 48, 140, 26),
                    arr("a4", "attack", 82, 48, 140, 74),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 10: Serve Receive With Quick Attack",
    },
    {
        "id": "ex-spike-out-of-system-highball",
        "title": "Out-of-System High-Ball Hitting & Tooling the Block",
        "summary": "Teaches hitters how to score or stay aggressive without making unforced errors on imperfect, high out-of-system sets.",
        "instructions": "1. Coach tosses an intentionally messy first ball (deep or wide) -> Non-setter bump-sets a high ball 2m off the net to Zone 4 or Zone 2.\n2. Two blockers set a strong closed block at the pin.\n3. Hitter waits patiently behind the 3m line, tracks the ball late, and chooses: (a) high wipe off the blocker's outside hand, (b) sharp high-seam swing, or (c) deep roll-shot to Zone 1/5.\n4. Scoring: +2 for kill/tool, +1 for forcing an out-of-system dig, -2 for hitting into the net or out of bounds.",
        "coachingCues": [
            "Wait! Don't start your approach until the high ball begins descending.",
            "Aim for the blocker's OUTSIDE hand when tight — swing high, never down into the chest.",
            "A smart recycled shot keeps the rally alive; unforced errors gift points."
        ],
        "commonMistakes": [
            "Swinging blindly into a closed double block.",
            "Approaching too early and getting jammed underneath the ball."
        ],
        "variations": {
            "easierForBronze": "Single blocker only; reward any clean over-the-net topspin attack into the court.",
            "harderForOr": "Play out the full rally 6v6 whenever the opponent digs the out-of-system attack."
        },
        "phase": "tactical",
        "targetSkills": ["spike", "set"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 15,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Bump-Set High -> Tool / Recycle",
                "tokens": [
                    tok("l", "playerA", "L", 44, 58), tok("oh", "playerA", "OH", 56, 18),
                    tok("b1", "playerB", "B1", 96, 20), tok("b2", "playerB", "B2", 96, 30),
                    tok("d1", "playerB", "D1", 140, 26), tok("d2", "playerB", "D2", 142, 68),
                    tok("ball", "ball", "", 46, 56),
                ],
                "arrows": [
                    arr("a1", "ball", 46, 56, 72, 20),
                    arr("a2", "move", 56, 18, 72, 20),
                    arr("a3", "attack", 74, 20, 96, 16),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Thinking Volleyball (Mike Hebert) & Volleyball Coaching Bible Vol. II",
        "sourceChapter": "Ch. 4 & 6: Honing Vital Skills & Offensive Blueprint",
    },
    {
        "id": "ex-spike-backrow-pipe",
        "title": "Back-Row Attack (Zone 6 Pipe & Zone 1 Bic/D-Ball)",
        "summary": "Introduces safe, powerful 3m-line takeoff mechanics for back-row attackers to add a fourth offensive dimension.",
        "instructions": "1. Place a line of attackers behind the 3m line in Zone 6 (and optionally Zone 1).\n2. Setter delivers a medium-high ball 1.5m behind the 3m line.\n3. Attacker approaches cleanly behind the line, takes off BEFORE the 3m line, broad-jumps slightly forward into the court while contacting high with strong topspin, and lands safely inside the 3m zone.\n4. Progress from no block to live single blocker.",
        "coachingCues": [
            "Check your takeoff foot — stay 15 cm behind the 3m line to avoid foot faults.",
            "Snap wrist aggressively for topspin so the ball dives sharply inside the back endline.",
            "Contact in front of the head with full arm reach."
        ],
        "commonMistakes": [
            "Stepping on the 3m line during takeoff.",
            "Hitting flat with no topspin, sailing long past the endline."
        ],
        "variations": {
            "easierForBronze": "Practice standing topspin downballs from behind the 3m line before adding a jump.",
            "harderForOr": "Combine with front-row quick MB decoy to open a clean seam down the middle."
        },
        "phase": "technical",
        "targetSkills": ["spike"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 12,
        "playersMin": 5,
        "playersOptimal": 10,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["10 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Zone 6 Pipe Takeoff Behind 3m",
                "tokens": [
                    tok("p6", "playerA", "P6", 44, 50), tok("s", "playerA", "S", 78, 60),
                    tok("c1", "coach", "C", 40, 26), tok("d1", "playerB", "D1", 142, 34), tok("d2", "playerB", "D2", 142, 66),
                    tok("ball", "ball", "", 76, 58),
                ],
                "arrows": [
                    arr("a1", "ball", 76, 58, 64, 50),
                    arr("a2", "move", 46, 50, 62, 50),
                    arr("a3", "attack", 64, 50, 148, 36),
                ],
                "zones": [
                    zone("z1", 52, 42, 13, 16, "Takeoff", "rgba(245,158,11,0.25)"),
                ],
            },
        ]),
        "sourceBook": "Coaching Volleyball Technical and Tactical Skills (ASEP)",
        "sourceChapter": "Ch. 3: Offensive Technical Skills (Back-Row Attack)",
    },

    # ======================== BLOCKING (5) ========================
    {
        "id": "ex-block-hand-position-penetration",
        "title": "Blocking Hand Penetration & Eye Sequence (Bronze/Silver)",
        "summary": "Teaches safe net spacing, big spread fingers penetrating over the tape, sealed shoulders, and the ball–setter–ball–hitter visual sequence.",
        "instructions": "1. Stage 1 (5 min): Pair players across the net. One holds a ball just above the tape while the blocker jumps straight up (no broad jump), presses big spread hands OVER the net, and turns outside hand slightly inward to funnel the ball back into the court.\n2. Stage 2 (5 min): Visual Response — Coach tosses to a setter who sets Zone 4 or Zone 2. Blockers practice the 4-part eye sequence: Pass -> Setter -> Set trajectory -> Hitter's shoulder, then close with a shuffle or crossover step.\n3. Stage 3 (5 min): Jump and penetrate on coach's slapped ball at the pins without touching the net.",
        "coachingCues": [
            "Start with elbows bent and hands high at forehead level — NEVER drop hands to your waist before jumping.",
            "Press over the net (penetrate), don't just reach straight up.",
            "Eyes: Ball -> Setter -> Ball -> Hitter's attacking shoulder."
        ],
        "commonMistakes": [
            "Swinging arms downward before jumping and hitting the bottom of the net.",
            "Drifting sideways in mid-air and crashing into your teammate or the net.",
            "Jumping too early (on the set instead of the hitter's takeoff)."
        ],
        "variations": {
            "easierForBronze": "Start with coach standing on floor/box holding the ball above the tape so blockers feel exact hand press.",
            "harderForOr": "Live hitters swinging at 75–100% against a closing double block."
        },
        "phase": "technical",
        "targetSkills": ["block"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 15,
        "playersMin": 4,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["6–10 volleyballs", "Optional coaching box"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Eye Sequence & Pin Close",
                "tokens": [
                    tok("b4", "playerA", "B4", 84, 24), tok("b3", "playerA", "MB", 84, 50), tok("b2", "playerA", "B2", 84, 76),
                    tok("s", "playerB", "S", 102, 42), tok("oh", "playerB", "OH", 104, 78), tok("op", "playerB", "OP", 104, 22),
                    tok("ball", "ball", "", 102, 42),
                ],
                "arrows": [
                    arr("a1", "ball", 102, 44, 102, 76),
                    arr("a2", "move", 84, 52, 84, 70),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 5: Blocking (Visual Response & Hand Position)",
    },
    {
        "id": "ex-block-double-close-footwork",
        "title": "Double-Block Pin Closing & Seam Sealing",
        "summary": "Develops fast 3-step crossover footwork for Middle Blockers closing cleanly to the outside/opposite pin blocker with zero gap between arms.",
        "instructions": "1. Place a Pin Blocker at Zone 4, a Middle Blocker at Zone 3, and a Pin Blocker at Zone 2.\n2. Pin blockers set the line (or inside seam per game plan) and hold still as the anchor.\n3. Coach slaps or sets a ball toward Zone 4 or Zone 2 -> Middle executes explosive 3-step crossover (open–cross–plant) to arrive shoulder-to-shoulder with the pin blocker.\n4. Both jump simultaneously with zero gap between inside arms; alternate left and right for 6 reps per MB.",
        "coachingCues": [
            "Pin blocker sets the position — Middle closes ALL THE WAY to the pin.",
            "Plant the outside foot hard to stop sideways drift before jumping vertically.",
            "Seal the seam: inside thumbs close together, outside hand angled back into court."
        ],
        "commonMistakes": [
            "Pin blocker drifting inward and leaving the sideline wide open.",
            "Middle jumping while still moving sideways, causing collisions and net faults."
        ],
        "variations": {
            "easierForBronze": "Use a 2-step side shuffle without a live hitter; focus on clean vertical landing.",
            "harderForOr": "Add a live setter running fast-tempo pin sets plus a quick middle decoy to test read-blocking speed."
        },
        "phase": "technical",
        "targetSkills": ["block"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 15,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["10 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "MB 3-Step Crossover to Pin",
                "tokens": [
                    tok("b4", "playerA", "OH", 84, 22), tok("mb", "playerA", "MB", 84, 50), tok("b2", "playerA", "OP", 84, 78),
                    tok("c1", "coach", "C", 104, 20), tok("ball", "ball", "", 102, 20),
                ],
                "arrows": [
                    arr("a1", "move", 84, 48, 84, 30),
                ],
                "zones": [
                    zone("z1", 80, 18, 10, 18, "Seal", "rgba(37,99,235,0.28)"),
                ],
            },
            {
                "id": "f2",
                "label": "Sealed Double Block",
                "tokens": [
                    tok("b4", "playerA", "OH", 84, 20), tok("mb", "playerA", "MB", 84, 28), tok("b2", "playerA", "OP", 84, 78),
                    tok("c1", "coach", "C", 104, 20), tok("ball", "ball", "", 92, 22),
                ],
                "arrows": [
                    arr("a1", "attack", 102, 20, 88, 22),
                    arr("a2", "ball", 88, 22, 114, 26),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Drills (Christian Kröger) & AVCA Skills & Drills",
        "sourceChapter": "Kapitel 5: Block (5.5–5.9) & Ch. 5: Blocking",
    },
    {
        "id": "ex-block-transition-counterattack",
        "title": "Block–Transition–Counterattack (Two-Ball Sequence)",
        "summary": "Trains front-row blockers to land from a block, immediately peel off the net to their hitting approach, and score on counterattack.",
        "instructions": "1. Set up 3 front-row blockers + Setter + 2 backcourt defenders on Side A.\n2. Ball 1: Coach hits a live attack against Side A's double block (or tips behind the block).\n3. Immediately after landing, blockers turn and sprint off the net to their attacking approach spots (Zone 4, Zone 3, Zone 2).\n4. Ball 2: Coach tosses a free ball/dig to Side A's defenders -> Setter distributes to one of the transitioning blockers for a full counterattack swing.",
        "coachingCues": [
            "Open up toward the court as you land — NEVER backpedal slowly.",
            "Sprint to the 3m line fast so you're available before the setter touches the ball.",
            "Shout 'FREE!' or 'TRANSITION!' to trigger the whole front row together."
        ],
        "commonMistakes": [
            "Blockers lingering near the net watching the defense dig, leaving the setter with no hitting options.",
            "Middle blocker forgetting to pull off for the quick counterattack."
        ],
        "variations": {
            "easierForBronze": "Run with just 1 pin blocker + setter + 1 defender so the peel-off path is super clear.",
            "harderForOr": "Live 6v6 rally where Side A only scores if they kill the transition ball after a block touch."
        },
        "phase": "tactical",
        "targetSkills": ["block", "spike", "defense"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 15,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Step 1: Block at Net",
                "tokens": [
                    tok("oh", "playerA", "OH", 84, 22), tok("mb", "playerA", "MB", 84, 30), tok("s", "playerA", "S", 74, 72),
                    tok("d1", "playerA", "L", 36, 32), tok("d2", "playerA", "D6", 32, 54),
                    tok("c1", "coach", "C", 104, 24), tok("ball", "ball", "", 100, 24),
                ],
                "arrows": [
                    arr("a1", "attack", 100, 24, 38, 54),
                ],
                "zones": [],
            },
            {
                "id": "f2",
                "label": "Step 2: Peel Off & Counterattack",
                "tokens": [
                    tok("oh", "playerA", "OH", 58, 16), tok("mb", "playerA", "MB", 66, 48), tok("s", "playerA", "S", 78, 58),
                    tok("d1", "playerA", "L", 36, 32), tok("d2", "playerA", "D6", 34, 54),
                    tok("c1", "coach", "C", 104, 24), tok("ball", "ball", "", 76, 58),
                ],
                "arrows": [
                    arr("a1", "move", 84, 22, 58, 16),
                    arr("a2", "move", 84, 30, 66, 48),
                    arr("a3", "ball", 36, 54, 76, 58),
                    arr("a4", "ball", 78, 56, 80, 18),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 5 & 9: Block–Counterattack & Transitioning",
    },
    {
        "id": "ex-block-joust-softblock",
        "title": "Tight-Pass Joust & Controlled Soft-Block",
        "summary": "Teaches front-row players how to win 50/50 tight balls above the net with strong two-hand presses and angle soft-blocks back to their own court.",
        "instructions": "1. Pair players across the net in 3 stations (Zones 4, 3, 2).\n2. Coach tosses a ball tightly along the top of the net tape.\n3. Both players jump simultaneously with strong, spread two-hand posture (no slapping with one hand!) and push firmly through the ball to win the joust.\n4. Second half (5 min): One player hits controlled high shots off the blocker's fingertips; blocker practices slight backward wrist angle ('soft-block') to pop the ball high for their own backcourt defense.",
        "coachingCues": [
            "Two strong hands on every tight ball — never swing one hand blindly into the net.",
            "Win the joust by being the SECOND player to push cleanly at peak height.",
            "On a soft-block, keep hands high and absorb upward so your libero can dig easily."
        ],
        "commonMistakes": [
            "Reaching across the net before the opponent has attacked.",
            "Swinging arms through the net tape for a net violation."
        ],
        "variations": {
            "easierForBronze": "Toss slightly to one side so players practice timing clean 2-hand net touches without body contact.",
            "harderForOr": "Live 3v3 mini-rallies starting from a tight overpass toss."
        },
        "phase": "technical",
        "targetSkills": ["block"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 10,
        "playersMin": 4,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["6 volleyballs"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "3-Station Net Joust & Soft-Block",
                "tokens": [
                    tok("a1", "playerA", "1", 84, 24), tok("b1", "playerB", "2", 96, 24),
                    tok("a2", "playerA", "3", 84, 50), tok("b2", "playerB", "4", 96, 50),
                    tok("a3", "playerA", "5", 84, 76), tok("b3", "playerB", "6", 96, 76),
                    tok("ball", "ball", "", 90, 50), tok("c1", "coach", "C", 90, 6),
                ],
                "arrows": [
                    arr("ar1", "ball", 90, 50, 56, 50),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball: Steps to Success (Becky Schmidt)",
        "sourceChapter": "Step 5: Blocking",
    },
    {
        "id": "ex-block-channel-defense",
        "title": "Block-Defense Channeling (Block Line, Dig Cross)",
        "summary": "Synchronizes the block with backcourt defenders so blockers take away one clear lane and defenders own the remaining open seams.",
        "instructions": "1. Defense side: 2 blockers (Zone 4/3) + 3 backcourt defenders (Zones 5, 6, 1).\n2. Offense side: Setter + Outside hitter hitting from Zone 4.\n3. Game Plan Rule: Blockers line up outside hand on the ball to seal the LINE completely. Backcourt defenders position around the block shadow — Zone 5 digs sharp cross, Zone 6 owns deep seam/deep line, Zone 1 covers off-speed/deep cross.\n4. Score 1 point for every clean dig that turns into a controlled transition set.",
        "coachingCues": [
            "Defenders: 'Look AROUND the block, never hide behind it!'",
            "Off-blocker (Zone 2) drops off the net to the 3m line to dig tips and sharp cuts.",
            "Blockers must hold their assigned lane so defenders can trust them."
        ],
        "commonMistakes": [
            "Blocker jumping late and opening a huge seam right down the line.",
            "Defenders standing in the block's shadow where no ball can reach them."
        ],
        "variations": {
            "easierForBronze": "Use a single pin blocker holding line + 3 defenders reading cross-court hits.",
            "harderForOr": "Alternate calls between 'Take Line' and 'Take Cross' on every rally."
        },
        "phase": "tactical",
        "targetSkills": ["block", "defense"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 15,
        "playersMin": 7,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Block Line -> Funnel to Defenders",
                "tokens": [
                    tok("b2", "playerA", "B2", 84, 78), tok("mb", "playerA", "MB", 84, 70),
                    tok("off", "playerA", "OH", 64, 34),
                    tok("d1", "playerA", "D1", 46, 76), tok("d6", "playerA", "D6", 26, 56), tok("d5", "playerA", "L", 40, 28),
                    tok("att", "playerB", "OH", 100, 78), tok("s", "playerB", "S", 104, 42),
                    tok("ball", "ball", "", 98, 78),
                ],
                "arrows": [
                    arr("a1", "attack", 98, 78, 42, 28),
                    arr("a2", "attack", 98, 78, 28, 56),
                    arr("a3", "ball", 42, 28, 74, 58),
                ],
                "zones": [
                    zone("z1", 56, 72, 26, 16, "Blocked", "rgba(100,116,139,0.28)"),
                ],
            },
        ]),
        "sourceBook": "Thinking Volleyball (Mike Hebert) & Coaching Volleyball Technical and Tactical Skills",
        "sourceChapter": "Ch. 5: Team Defense & Ch. 6: Defensive Tactical Skills",
    },

    # ======================== DEFENSE / DIGGING (5) ========================
    {
        "id": "ex-def-dig-tip-chase",
        "title": "Dig, Tip, Chase (3-Ball Defensive Pursuit)",
        "summary": "High-energy individual defensive drill combining hard-driven digging, quick sprint for a short tip, and emergency deep-ball chase.",
        "instructions": "1. Defender starts in Zone 5 (or Zone 1); Coach stands at the opposite/same net with balls; Shagger collects.\n2. Ball 1 (DIG): Coach hits a hard driven ball right at the defender -> dig high to center court.\n3. Ball 2 (TIP): Immediately toss a soft tip just behind the 3m line -> defender sprints forward, stays low, and pops it high.\n4. Ball 3 (CHASE): Coach tosses a high deep ball toward the corner -> defender sprints back, turns hips, and sends a high playable rescue ball back into the court. Rotate every 3-ball set.",
        "coachingCues": [
            "Stay low on the dig — absorb hard pace with soft, angled forearms.",
            "NEVER give up on Ball 3 — hustle builds defensive culture.",
            "Call 'BALL!' and keep your chin down toward the ball on every contact."
        ],
        "commonMistakes": [
            "Standing straight up immediately after digging Ball 1.",
            "Swinging wildly at the short tip instead of scooping it high."
        ],
        "variations": {
            "easierForBronze": "Use soft coach tosses for all 3 balls with slightly slower pacing.",
            "harderForOr": "Require defender to transition into a back-row attack after digging Ball 3."
        },
        "phase": "technical",
        "targetSkills": ["defense"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 15,
        "playersMin": 4,
        "playersOptimal": 10,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Ball 1: Hard Dig -> Ball 2: Short Tip",
                "tokens": [
                    tok("d1", "playerA", "D", 40, 28), tok("d2", "playerA", "2", 18, 20), tok("d3", "playerA", "3", 12, 20),
                    tok("c1", "coach", "C", 82, 46), tok("ct1", "cart", "", 84, 60),
                    tok("ball", "ball", "", 78, 44),
                ],
                "arrows": [
                    arr("a1", "attack", 78, 44, 42, 28),
                    arr("a2", "ball", 42, 28, 66, 52),
                    arr("a3", "move", 40, 30, 62, 34),
                ],
                "zones": [],
            },
            {
                "id": "f2",
                "label": "Ball 3: Deep Corner Chase",
                "tokens": [
                    tok("d1", "playerA", "D", 62, 34), tok("d2", "playerA", "2", 18, 20), tok("d3", "playerA", "3", 12, 20),
                    tok("c1", "coach", "C", 82, 46), tok("ct1", "cart", "", 84, 60),
                    tok("ball", "ball", "", 24, 72),
                ],
                "arrows": [
                    arr("a1", "ball", 78, 48, 24, 72),
                    arr("a2", "move", 60, 36, 26, 70),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 6: Digging (Dig, Tip, Chase)",
    },
    {
        "id": "ex-def-triangle-base-read",
        "title": "Triangle Base-to-Read Defensive Posture",
        "summary": "Drills the exact defensive rhythm of Base -> Read -> Move -> Stop -> Dig across all 3 backcourt defenders simultaneously.",
        "instructions": "1. Place 3 defenders in backcourt base (Zones 5, 6, 1) and 3 hitters/tossers across the net (Zones 4, 3, 2).\n2. Ball is passed between the 3 opposing hitters; as the ball moves left/center/right, the 3 defenders shift together as a connected triangle.\n3. When the hitter swings (or tips), all 3 defenders freeze in a low split-step at contact, read the shoulder, dig high to center court, and reset to base.\n4. Run 60-second defensive shifts, then rotate fresh defenders in.",
        "coachingCues": [
            "Move while the ball is in the air; be STOPPED and LOW at hitter contact.",
            "Heels off the floor, weight on the balls of your feet, forearms out in front.",
            "Talk constantly: 'OUTSIDE!', 'MIDDLE!', 'TIP!'"
        ],
        "commonMistakes": [
            "Still running when the attacker strikes the ball (getting wrong-footed).",
            "Defenders drifting too close together and leaving deep corners empty."
        ],
        "variations": {
            "easierForBronze": "Coach holds the ball at Zone 4/3/2 and tosses/slaps slow downballs so defenders master the triangle shift.",
            "harderForOr": "Add live setter + 3 hitters running full-speed offense while defenders play out the dig to a counterattack."
        },
        "phase": "tactical",
        "targetSkills": ["defense"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 15,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["10 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Shift Triangle to Zone 4 Attack",
                "tokens": [
                    tok("d5", "playerA", "D5", 42, 26), tok("d6", "playerA", "D6", 26, 54), tok("d1", "playerA", "D1", 46, 74),
                    tok("h4", "playerB", "H4", 102, 76), tok("h3", "playerB", "H3", 102, 50), tok("h2", "playerB", "H2", 102, 24),
                    tok("ball", "ball", "", 100, 76),
                ],
                "arrows": [
                    arr("a1", "move", 36, 28, 42, 26),
                    arr("a2", "move", 28, 50, 26, 54),
                    arr("a3", "move", 36, 72, 46, 74),
                    arr("a4", "attack", 98, 76, 44, 28),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 8: Playing Defense (Triangle)",
    },
    {
        "id": "ex-def-hitters-vs-defense",
        "title": "Hitters vs. Team Defense (Perimeter & Rotational)",
        "summary": "Full 6-player team defense simulation against repeated live attacks from Zone 4, Zone 3, and Zone 2.",
        "instructions": "1. Place a full 6-player defensive unit on Side A (3 blockers + 3 backcourt defenders) and 3 attackers + 1 setter + coach feeder on Side B.\n2. Coach feeds continuous balls to Side B's setter -> attackers hit live against Side A's block & defense.\n3. Side A must dig cleanly and deliver a playable transition set (or complete a controlled counterattack) to earn 1 defensive stop.\n4. Goal: Record 5 clean defensive stops in a row (or 8 out of 12 balls), then switch Offense and Defense.",
        "coachingCues": [
            "Blockers: call 'UP!' and close to the pin; off-blocker peels to 3m tip coverage.",
            "Backcourt: dig high to the middle of the court (~3m line) so everyone can run offense.",
            "Celebrate great digs — defensive energy is contagious!"
        ],
        "commonMistakes": [
            "Front-row off-blocker standing still at the net during an attack from the opposite pin.",
            "Digging straight back over the net as an easy free ball."
        ],
        "variations": {
            "easierForBronze": "Coach hits controlled downballs from a box/standing position instead of full jump attacks.",
            "harderForOr": "Full live rally after every dig — Defense only earns the point if they win the counterattack rally."
        },
        "phase": "tactical",
        "targetSkills": ["defense", "block", "spike"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 20,
        "playersMin": 9,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "6-Player Perimeter Defense",
                "tokens": [
                    tok("b4", "playerA", "B4", 84, 22), tok("mb", "playerA", "MB", 84, 30), tok("b2", "playerA", "B2", 66, 66),
                    tok("d5", "playerA", "L", 44, 24), tok("d6", "playerA", "D6", 26, 48), tok("d1", "playerA", "D1", 44, 74),
                    tok("op", "playerB", "OP", 100, 22), tok("s", "playerB", "S", 104, 48), tok("oh", "playerB", "OH", 100, 78),
                    tok("ball", "ball", "", 98, 22),
                ],
                "arrows": [
                    arr("a1", "attack", 98, 22, 46, 74),
                    arr("a2", "ball", 46, 74, 74, 52),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 8: Playing Defense (Hitters Versus Team Defense)",
    },
    {
        "id": "ex-def-scramble-chaos",
        "title": "Scramble & Chaos Pursuit (Out-of-System Rescue)",
        "summary": "Teaches relentless emergency ball pursuit, vocal communication, and turning broken plays into aggressive free/downballs.",
        "instructions": "1. Put 6 players on Side A; Coach and 2 helpers stand on Side B with a cart of balls.\n2. Coach fires rapid unpredictable balls — deflections off the net tape, deep sideline lobs, short tips, and driven spikes.\n3. Team must keep every ball off the floor using 3 contacts and return a controlled attack/downball over the net.\n4. Bonus point every time a player successfully rescues a ball outside the sidelines and teammates finish with 3 contacts.",
        "coachingCues": [
            "First touch goes HIGH and IN-BOUNDS — give your teammates a chance.",
            "Loudest voice owns the ball; never watch a ball drop between two players.",
            "Better to try and dive than stand and watch."
        ],
        "commonMistakes": [
            "Silently assuming a teammate will get the awkward ball.",
            "Slapping emergency balls sideways out of bounds instead of high toward center court."
        ],
        "variations": {
            "easierForBronze": "Allow one bounce on impossible sideline rescues to encourage chasing effort.",
            "harderForOr": "Immediately slap a second ball the instant they return the first — 10-ball relentless wave!"
        },
        "phase": "game",
        "targetSkills": ["defense", "pass"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 12,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["15 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Unpredictable Multi-Ball Scramble",
                "tokens": [
                    tok("p1", "playerA", "1", 66, 26), tok("p2", "playerA", "2", 68, 50), tok("p3", "playerA", "3", 66, 74),
                    tok("p4", "playerA", "4", 36, 26), tok("p5", "playerA", "5", 30, 50), tok("p6", "playerA", "6", 36, 74),
                    tok("c1", "coach", "C", 104, 50), tok("ct1", "cart", "", 112, 50), tok("ball", "ball", "", 94, 50),
                ],
                "arrows": [
                    arr("a1", "ball", 100, 48, 52, 10),
                    arr("a2", "move", 38, 26, 52, 12),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 6 & 8: Chaos & Scramble",
    },
    {
        "id": "ex-def-emergency-sprawl-roll",
        "title": "Controlled Low Dig, Sprawl & Side-Roll Progression",
        "summary": "Safe, progressive floor-defense mechanics teaching players how to extend their defensive range without bruising knees or elbows.",
        "instructions": "1. Stage 1 (4 min, no ball): Start from low squat/lunge; practice stepping deep with the outside leg, sliding weight smoothly onto the side of the thigh/hip (never slamming the kneecap!), and rolling back up to feet.\n2. Stage 2 (4 min): Partner rolls or softly tosses balls 1.5m to the left and right -> defender lunges low, digs with one or two hands, executes safe sprawl/roll, and pops right back up.\n3. Stage 3 (4 min): Coach tips short balls at 3m line -> defender executes controlled forward slide/pancake reach.",
        "coachingCues": [
            "Stay low BEFORE you dive — falling from low height never hurts.",
            "Keep chin tucked and contact the floor on meaty thigh/hip/chest, never knees or point of elbow.",
            "Bounce straight back up into ready posture immediately."
        ],
        "commonMistakes": [
            "Dropping straight onto the kneecaps from a standing posture.",
            "Reaching with one arm when two quick steps would allow a balanced two-arm dig."
        ],
        "variations": {
            "easierForBronze": "Keep to low lunge-and-step digs without full floor dives.",
            "harderForOr": "Rapid left-right-short 6-ball dig gauntlet with live recovery."
        },
        "phase": "technical",
        "targetSkills": ["defense"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 12,
        "playersMin": 4,
        "playersOptimal": 10,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["8 volleyballs", "Knee pads recommended"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Low Extension & Recovery Lanes",
                "tokens": [
                    tok("d1", "playerA", "1", 44, 28), tok("f1", "playerB", "F1", 76, 28),
                    tok("d2", "playerA", "2", 44, 52), tok("f2", "playerB", "F2", 76, 52),
                    tok("d3", "playerA", "3", 44, 76), tok("f3", "playerB", "F3", 76, 76),
                    tok("ball", "ball", "", 60, 22),
                ],
                "arrows": [
                    arr("a1", "ball", 72, 28, 48, 18),
                    arr("a2", "move", 44, 28, 48, 18),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball: Steps to Success & Kröger Volleyball Drills",
        "sourceChapter": "Step 6: Digging & Kapitel 6: Feldverteidigung (6.1–6.5)",
    },

    # ======================== GAME SITUATIONS & COMPETITIVE (8) ========================
    {
        "id": "ex-game-team-wash",
        "title": "Team Wash (Must Win 2-of-2 / Serve + Free Ball)",
        "summary": "Classic high-intensity 6v6 competitive drill where a team must win BOTH a serve-receive rally and a follow-up free-ball rally to score 1 big point.",
        "instructions": "1. Full 6v6 setup (perfect for a 12-player section!).\n2. Ball 1 (Serve): Side A serves to Side B -> play full rally to completion.\n3. Ball 2 (Free Ball): Regardless of who won Ball 1, Coach immediately tosses a free ball to the winner of Ball 1 (or the losing side for comeback pressure) -> play rally #2.\n4. Scoring: If the SAME team wins both balls, they score 1 'Wash' point (play to 5 Wash points). If teams split 1–1, it's a 'Wash' (0 points) and teams rotate!",
        "coachingCues": [
            "Zero let-down after winning Ball 1 — Ball 2 is where the point is earned!",
            "Call 'FREE!' early and transition cleanly off the net on Ball 2.",
            "Track unforced errors — giving away Ball 2 hurts twice."
        ],
        "commonMistakes": [
            "Celebrating Ball 1 and getting caught flat-footed on the instant free ball.",
            "Forgetting to rotate after each wash cycle."
        ],
        "variations": {
            "easierForBronze": "Coach tosses easy free balls for both Ball 1 and Ball 2; award bonus point for every 3-contact rally.",
            "harderForOr": "3-ball wash (Serve -> Free Ball -> Downball at Libero) — must win 2 of 3 to score."
        },
        "phase": "game",
        "targetSkills": ["pass", "set", "spike", "defense", "block", "serve"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 20,
        "playersMin": 8,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "Ball cart", "Scoreboard"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "6v6 Wash — Ball 1 Serve + Instant Ball 2 Free Ball",
                "tokens": [
                    tok("a1", "playerA", "4", 76, 24), tok("a2", "playerA", "3", 78, 50), tok("a3", "playerA", "2", 76, 76),
                    tok("a4", "playerA", "5", 34, 26), tok("a5", "playerA", "6", 30, 50), tok("a6", "playerA", "1", 34, 74),
                    tok("b1", "playerB", "2", 104, 24), tok("b2", "playerB", "3", 102, 50), tok("b3", "playerB", "4", 104, 76),
                    tok("b4", "playerB", "1", 146, 26), tok("b5", "playerB", "6", 150, 50), tok("b6", "playerB", "5", 146, 74),
                    tok("c1", "coach", "C", 90, 6), tok("ct1", "cart", "", 98, 6), tok("ball", "ball", "", 90, 12),
                ],
                "arrows": [
                    arr("ar1", "ball", 90, 12, 46, 50),
                    arr("ar2", "ball", 90, 12, 134, 50),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA) & Thinking Volleyball",
        "sourceChapter": "Ch. 2: Team Wash & Ch. 2: Running Competitive Practices",
    },
    {
        "id": "ex-game-king-of-court-4v4",
        "title": "Queen / King of the Court (4v4 Fast-Rotation Game)",
        "summary": "Fast-paced 4v4 competitive game maximizing touches per player, rapid transition, and smart shot placement with 3 teams of 4 (ideal for 12 players!).",
        "instructions": "1. Split 12 players into 3 teams of 4 (Team A = Queens/Kings on Side A, Team B = Challengers on Side B, Team C waiting off the endline of Side B).\n2. Challengers enter with a free ball or serve to the Kings -> play live rally.\n3. If Kings win the rally, they earn 1 point and stay on Side A; Team B rotates off and Team C sprints right onto Side B.\n4. If Challengers win, they sprint under the net to become the new Kings (0 pts yet) while Team A rotates to the waiting line. First team to 7 King points wins!",
        "coachingCues": [
            "Sprint onto the court ready — zero wasted seconds between rallies!",
            "Communicate who takes the middle seam in a 4-player diamond.",
            "Every team MUST use 3 contacts to qualify for a King point."
        ],
        "commonMistakes": [
            "Waiting line chatting instead of being ready at the sideline to sprint in.",
            "Sending over 1-contact panicked balls instead of setting up attacks."
        ],
        "variations": {
            "easierForBronze": "Challengers enter with an easy high toss from the 3m line; all 4 players rotate setting.",
            "harderForOr": "Challengers must win 2 consecutive rallies (Serve-Receive + Free Ball) to dethrone the Kings."
        },
        "phase": "game",
        "targetSkills": ["pass", "set", "spike", "defense"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 20,
        "playersMin": 8,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["6–10 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "3 Teams of 4 — King of the Court",
                "tokens": [
                    tok("k1", "playerA", "K1", 72, 34), tok("k2", "playerA", "K2", 72, 66),
                    tok("k3", "playerA", "K3", 36, 34), tok("k4", "playerA", "K4", 36, 66),
                    tok("ch1", "playerB", "B1", 108, 34), tok("ch2", "playerB", "B2", 108, 66),
                    tok("ch3", "playerB", "B3", 144, 34), tok("ch4", "playerB", "B4", 144, 66),
                    tok("w1", "playerB", "C1", 172, 24), tok("w2", "playerB", "C2", 172, 42),
                    tok("w3", "playerB", "C3", 172, 60), tok("w4", "playerB", "C4", 172, 78),
                    tok("ball", "ball", "", 108, 50),
                ],
                "arrows": [
                    arr("a1", "move", 168, 42, 144, 34),
                    arr("a2", "move", 108, 34, 72, 34),
                ],
                "zones": [
                    zone("z1", 16, 12, 72, 76, "King Side", "rgba(234,179,8,0.12)"),
                ],
            },
        ]),
        "sourceBook": "Volleyball Drills (Christian Kröger) & Coaching Youth Volleyball",
        "sourceChapter": "Kapitel 7: Basisspiele (4 vs. 4)",
    },
    {
        "id": "ex-game-3-to-5-point-sideout",
        "title": "Side-Out Rotation Game (3-to-5 Point Runs)",
        "summary": "Game-realistic 6v6 scoring format emphasizing first-ball side-out efficiency and breaking serve-receive slumps across all 6 rotations.",
        "instructions": "1. Full 6v6 match play with regular rotations.\n2. Receiving team starts in Rotation 1 and must score 3 side-outs (or 3 points total) before rotating to Rotation 2.\n3. Serving team earns bonus points for scoring 2+ consecutive points on serve (break-point streak).\n4. Coach tracks which specific rotation gives each team trouble so it becomes next week's training focus!",
        "coachingCues": [
            "Win the first-ball side-out: clean pass -> tempo set -> smart swing.",
            "Never lose two points in a row on serve-receive — call a quick huddle and reset.",
            "Servers: hit the target seam the coach calls."
        ],
        "commonMistakes": [
            "Getting stuck in one weak rotation due to passive serve-receive.",
            "Serving errors immediately after winning a hard-fought side-out."
        ],
        "variations": {
            "easierForBronze": "Play 2-point rotation goals using 4-2 offense so setters stay front-row.",
            "harderForOr": "Start games at 20–20 in specific weak rotations (e.g., Rotation 1 or Rotation 4) to build clutch side-out execution."
        },
        "phase": "game",
        "targetSkills": ["pass", "set", "spike", "serve", "block", "defense"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 20,
        "playersMin": 10,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["6 volleyballs", "Scoreboard", "Rotation sheet"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "6v6 Full Rotation Side-Out",
                "tokens": [
                    tok("a4", "playerA", "OH", 60, 22), tok("a3", "playerA", "MB", 76, 48), tok("a2", "playerA", "OP", 76, 76),
                    tok("a5", "playerA", "L", 34, 28), tok("a6", "playerA", "P6", 30, 50), tok("a1", "playerA", "S", 48, 76),
                    tok("b2", "playerB", "OP", 104, 24), tok("b3", "playerB", "MB", 104, 50), tok("b4", "playerB", "OH", 104, 76),
                    tok("b1", "playerB", "Sv", 170, 26), tok("b6", "playerB", "P6", 146, 50), tok("b5", "playerB", "L", 146, 74),
                    tok("ball", "ball", "", 166, 26),
                ],
                "arrows": [
                    arr("ar1", "attack", 164, 26, 36, 28),
                    arr("ar2", "move", 48, 74, 76, 60),
                    arr("ar3", "ball", 36, 28, 76, 60),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 2 & 7: Three- to Five-Point Game & Serve Receive Full Rotation",
    },
    {
        "id": "ex-game-bonus-skill-scrimmage",
        "title": "Themed Bonus-Point 6v6 Scrimmage",
        "summary": "Adapts live 6v6 match play to reward tonight's exact training focus (e.g., +2 pts for middle kill, +2 pts for stuff block, +2 pts for 3-contact dig-kill).",
        "instructions": "1. Play a standard 6v6 set to 21 or 25 points.\n2. Before first serve, announce tonight's 2 focus bonuses (matching the skills worked on in tonight's session):\n   - Example Bronze: +1 bonus point for every 3-contact play over the net.\n   - Example Silver: +2 points for a kill off a serve-receive pass.\n   - Example Or: +2 points for a middle quick kill, pipe kill, or closed double-block stuff.\n3. Announce bonus points loudly to reinforce transfer from drills into match play.",
        "coachingCues": [
            "Focus on executing tonight's technical theme even when the score is tight.",
            "Transfer drill habits directly into live match speed.",
            "Keep bench/court energy positive and vocal."
        ],
        "commonMistakes": [
            "Reverting to old sloppy habits the moment live scoring starts.",
            "Forgetting to enforce the bonus theme consistently."
        ],
        "variations": {
            "easierForBronze": "Bonus point for every clean pass–set–hit rally even if the other team digs it.",
            "harderForOr": "Subtract 1 point for missed serves or net violations to enforce clean Or-level volleyball."
        },
        "phase": "game",
        "targetSkills": ["spike", "pass", "set", "block", "defense", "serve"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 25,
        "playersMin": 10,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["6 volleyballs", "Scoreboard"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Themed 6v6 Scrimmage",
                "tokens": [
                    tok("a1", "playerA", "4", 74, 24), tok("a2", "playerA", "3", 76, 50), tok("a3", "playerA", "2", 74, 76),
                    tok("a4", "playerA", "5", 34, 26), tok("a5", "playerA", "6", 30, 50), tok("a6", "playerA", "1", 34, 74),
                    tok("b1", "playerB", "2", 106, 24), tok("b2", "playerB", "3", 104, 50), tok("b3", "playerB", "4", 106, 76),
                    tok("b4", "playerB", "1", 146, 26), tok("b5", "playerB", "6", 150, 50), tok("b6", "playerB", "5", 146, 74),
                    tok("c1", "coach", "C", 90, 6), tok("ball", "ball", "", 90, 50),
                ],
                "arrows": [],
                "zones": [],
            },
        ]),
        "sourceBook": "Coaching Volleyball Technical and Tactical Skills (ASEP) & Thinking Volleyball",
        "sourceChapter": "Ch. 8: Practice Plans (Games Approach Transfer)",
    },
    {
        "id": "ex-game-2v4-control",
        "title": "2-vs-4 Ball Control & Shot-Placement Challenge",
        "summary": "High-touch small-sided game forcing two defenders to cover the whole court with non-stop hustle while 4 attackers work smart placement.",
        "instructions": "1. Place 2 players on Side A (defenders) and 4 players on Side B (1 setter + 3 attackers/defenders); keep extra pairs rotating in every 3 minutes.\n2. Side B starts with a controlled serve or free ball and tries to place shots into open spaces (tips, roll shots, deep corners — no reckless hard swings for Bronze).\n3. Side A earns 2 points for every rally they win (or 1 point simply for returning 3 consecutive attacks!).\n4. Rotate pairs through the 2-player side so everyone gets intense defensive reps.",
        "coachingCues": [
            "2-player side: split the court vertically, read the hitter's shoulders early, and set high to the middle.",
            "4-player side: look across the net BEFORE contacting to find the open space."
        ],
        "commonMistakes": [
            "2-player side chasing balls without calling 'MINE!' and colliding.",
            "4-player side hitting straight at one of the two defenders instead of reading open court."
        ],
        "variations": {
            "easierForBronze": "Narrow the court by 2 meters using cones so the 2 players can realistically cover it.",
            "harderForOr": "Full court, live attacking allowed, 2-player side must score via back-row attack to switch sides."
        },
        "phase": "game",
        "targetSkills": ["defense", "pass", "spike"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 15,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["8 volleyballs", "4 cones"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "2 Defenders vs. 4 Attackers",
                "tokens": [
                    tok("a1", "playerA", "D1", 44, 34), tok("a2", "playerA", "D2", 44, 66),
                    tok("b1", "playerB", "S", 104, 46), tok("b2", "playerB", "H1", 108, 22),
                    tok("b3", "playerB", "H2", 108, 78), tok("b4", "playerB", "D", 142, 50),
                    tok("ball", "ball", "", 108, 24),
                ],
                "arrows": [
                    arr("ar1", "attack", 106, 24, 24, 78),
                    arr("ar2", "move", 44, 66, 26, 76),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 6: Digging (Two Versus Four)",
    },
    {
        "id": "ex-game-frustration-ball-control",
        "title": "Frustration (Zero-Error 3-Contact Cooperative Challenge)",
        "summary": "Mental-toughness ball-control drill where the whole 12-player group must complete a streak of clean 3-contact plays without a single error.",
        "instructions": "1. Place 6 players on each side of the net (or 2 halves of 6).\n2. Goal: Complete 10 consecutive clean 3-contact rallies (Pass -> Set -> Controlled Attack/Roll-shot over the net) without letting the ball drop or committing a violation.\n3. If ANY ball drops or is sent over on 1–2 contacts, the count resets to 0!\n4. Builds vocal communication, composure, and team accountability.",
        "coachingCues": [
            "Every single touch matters — play safe, high, and smart when out of system.",
            "Call the ball early and loud so nobody hesitates.",
            "Stay positive after a reset — respond with focus, never blame."
        ],
        "commonMistakes": [
            "Getting impatient at rep 7–8 and swinging recklessly into the net.",
            "Going silent when the streak climbs high."
        ],
        "variations": {
            "easierForBronze": "Target streak of 5 consecutive 3-contact crossings (controlled high passes allowed on 3rd touch).",
            "harderForOr": "Target streak of 15 crossings with mandatory jump attacks on every 3rd contact."
        },
        "phase": "game",
        "targetSkills": ["pass", "set", "defense"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 10,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["4 volleyballs"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Cooperative 3-Contact Streak",
                "tokens": [
                    tok("a1", "playerA", "1", 70, 26), tok("a2", "playerA", "2", 74, 50), tok("a3", "playerA", "3", 70, 74),
                    tok("a4", "playerA", "4", 36, 26), tok("a5", "playerA", "5", 32, 50), tok("a6", "playerA", "6", 36, 74),
                    tok("b1", "playerB", "1", 110, 26), tok("b2", "playerB", "2", 106, 50), tok("b3", "playerB", "3", 110, 74),
                    tok("b4", "playerB", "4", 144, 26), tok("b5", "playerB", "5", 148, 50), tok("b6", "playerB", "6", 144, 74),
                    tok("ball", "ball", "", 74, 50),
                ],
                "arrows": [
                    arr("ar1", "ball", 36, 26, 72, 50),
                    arr("ar2", "ball", 74, 50, 72, 74),
                    arr("ar3", "attack", 72, 74, 144, 26),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 10: Practicing (Frustration)",
    },
    {
        "id": "ex-game-bronze-mini-3v3-catch-set",
        "title": "Bronze 3v3 Narrow-Court Rally Builder",
        "summary": "Beginner-friendly 3v3 game on a halved court width that guarantees every Bronze player gets 3x more touches and learns 3-contact rhythm.",
        "instructions": "1. Divide the full court lengthwise into TWO narrow courts (4.5m wide each) using floor tape or cones — 12 players play two simultaneous 3v3 games!\n2. Start rallies with an underhand/overhand serve or high free-ball toss.\n3. Rule: Teams earn 1 point for winning a rally, PLUS 1 bonus point whenever they execute Pass -> Set -> Attack.\n4. Rotate servers every side-out so every player serves, passes, sets, and hits.",
        "coachingCues": [
            "Always look to pass to the middle-front player (Setter).",
            "Call 'MINE!' on every first contact.",
            "Keep rallies alive — aim high over the net and deep into the court."
        ],
        "commonMistakes": [
            "All three players bunching into the same spot.",
            "Hitting the ball back over on the first contact out of panic."
        ],
        "variations": {
            "easierForBronze": "Allow the setter to catch and immediately self-toss-set the 2nd contact for the first 5 minutes.",
            "harderForOr": "Remove the bonus; require jump attacks and live blocking on the narrow court."
        },
        "phase": "game",
        "targetSkills": ["pass", "set", "serve"],
        "recommendedSections": ["bronze"],
        "durationMinutes": 20,
        "playersMin": 6,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["4 volleyballs", "Center divider cones"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Two Parallel 3v3 Narrow Courts",
                "tokens": [
                    tok("a1", "playerA", "1", 72, 30), tok("a2", "playerA", "2", 34, 22), tok("a3", "playerA", "3", 34, 40),
                    tok("b1", "playerB", "4", 108, 30), tok("b2", "playerB", "5", 146, 22), tok("b3", "playerB", "6", 146, 40),
                    tok("c1", "playerA", "7", 72, 70), tok("c2", "playerA", "8", 34, 60), tok("c3", "playerA", "9", 34, 78),
                    tok("d1", "playerB", "10", 108, 70), tok("d2", "playerB", "11", 146, 60), tok("d3", "playerB", "12", 146, 78),
                    tok("cn1", "cone", "", 40, 50), tok("cn2", "cone", "", 140, 50),
                ],
                "arrows": [
                    arr("ar1", "ball", 36, 22, 70, 30),
                    arr("ar2", "ball", 72, 30, 144, 40),
                ],
                "zones": [],
            },
        ], show_zones=False),
        "sourceBook": "Coaching Youth Volleyball & Kröger Volleyball Drills",
        "sourceChapter": "Unit 8 & Kapitel 7: Basisspiele (3 vs. 3)",
    },
    {
        "id": "ex-game-transition-6v6-offense-defense",
        "title": "Continuous Offense-to-Defense Transition Waves (Or)",
        "summary": "High-tempo 6v6 drill training rapid switching between block/dig defense and 3-option counterattack waves.",
        "instructions": "1. Full 6v6 on court; Coach stands beside the net with a cart of balls.\n2. Coach initiates with a hard downball to Side A -> Side A digs, transitions, and attacks live against Side B's block and defense.\n3. Play the rally out cleanly. As soon as the rally ends, Coach immediately slaps a new ball to the team that LOST the previous point (forcing instant defensive transition).\n4. Play 4-minute intense waves with 60-second hydration breaks.",
        "coachingCues": [
            "Zero mental downtime — the next ball comes immediately.",
            "Blockers peel off the net on EVERY dig to give 3 hitting options.",
            "Keep transition passes off the net (~2–3m) when digging hard swings."
        ],
        "commonMistakes": [
            "Front-row players forgetting to drop off the net when their libero digs a ball.",
            "Slowing down after winning/losing a rally."
        ],
        "variations": {
            "easierForBronze": "Pause 5 seconds between rallies so players reset base positions consciously.",
            "harderForOr": "Score 2 points for any transition kill off a hard-driven dig; track team transition kill %."
        },
        "phase": "game",
        "targetSkills": ["defense", "block", "spike", "set"],
        "recommendedSections": ["silver", "or"],
        "durationMinutes": 20,
        "playersMin": 10,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["15 volleyballs", "Ball cart"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Rapid Transition Wave",
                "tokens": [
                    tok("a1", "playerA", "OH", 60, 20), tok("a2", "playerA", "MB", 66, 48), tok("a3", "playerA", "OP", 62, 78),
                    tok("a4", "playerA", "L", 36, 28), tok("a5", "playerA", "D6", 30, 52), tok("a6", "playerA", "S", 76, 60),
                    tok("b1", "playerB", "B2", 96, 22), tok("b2", "playerB", "MB", 96, 36), tok("b3", "playerB", "B4", 112, 68),
                    tok("b4", "playerB", "D1", 142, 26), tok("b5", "playerB", "D6", 150, 50), tok("b6", "playerB", "D5", 140, 74),
                    tok("c1", "coach", "C", 90, 6), tok("ball", "ball", "", 76, 58),
                ],
                "arrows": [
                    arr("ar1", "ball", 76, 58, 78, 20),
                    arr("ar2", "attack", 80, 20, 140, 74),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Volleyball Skills & Drills (AVCA)",
        "sourceChapter": "Ch. 9: Transitioning (Team Transition)",
    },

    # ======================== COOLDOWN & DEBRIEF (2) ========================
    {
        "id": "ex-cooldown-stretch-debrief",
        "title": "Active Cooldown, Mobility & Coach Handoff Debrief",
        "summary": "Lowers heart rate, stretches high-load volleyball muscle groups (shoulders, calves, quads, hip flexors), and gathers quick session takeaways for coach notes.",
        "instructions": "1. Easy 2-minute light walk / ball pickup and equipment cleanup.\n2. Guided static stretches (4 min): posterior shoulder sleeper/cross-body stretch, doorway/partner chest opener, standing quad & hip flexor stretch, calf & Achilles stretch (30s each side).\n3. Team Huddle Debrief (4 min): Highlight 2 concrete wins from tonight's session, name 1 skill to carry into next week's session, and remind coaches to log Shared & Personal notes in MyVolley.",
        "coachingCues": [
            "Breathe deeply during stretches — never bounce.",
            "Hydrate immediately post-session (especially after high-jump sessions).",
            "End every evening on a clear, constructive takeaway."
        ],
        "commonMistakes": [
            "Rushing straight out of the gym without cooling down shoulders and calves.",
            "Forgetting to note what worked/didn't work for next week's rotating coach."
        ],
        "variations": {
            "easierForBronze": "Ask 2 players to share one thing they learned tonight to reinforce confidence.",
            "harderForOr": "Include 2 minutes of partner thoracic/shoulder mobility and quick self-rating of session intensity."
        },
        "phase": "cooldown",
        "targetSkills": ["defense"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 10,
        "playersMin": 4,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["None"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Center-Court Stretch & Huddle",
                "tokens": [
                    tok("c1", "coach", "C", 52, 50),
                    tok("p1", "playerA", "1", 36, 36), tok("p2", "playerA", "2", 46, 28), tok("p3", "playerA", "3", 60, 28),
                    tok("p4", "playerA", "4", 70, 38), tok("p5", "playerA", "5", 70, 62), tok("p6", "playerA", "6", 60, 72),
                    tok("p7", "playerA", "7", 46, 72), tok("p8", "playerA", "8", 36, 62),
                ],
                "arrows": [],
                "zones": [],
            },
        ], show_zones=False),
        "sourceBook": "Handbook of Sports Medicine and Science: Volleyball & Coaching Youth Volleyball",
        "sourceChapter": "Ch. 5 & 10: Recovery, Hydration & Practice Closure",
    },
    {
        "id": "ex-cooldown-free-serve-cool",
        "title": "Accuracy Serve-Out Finisher & Stretch",
        "summary": "Fun 8-minute cool-down challenge where players hit one target serve to finish before transitioning into shoulder/leg stretching.",
        "instructions": "1. Place 3 target zones/mats on the opposite side of the net.\n2. Each player serves until they hit 1 called target cleanly, then joins the stretching circle on the sideline.\n3. Once everyone hits their target (max 4 minutes), finish with 4 minutes of shoulder, hip, and calf static stretches + brief huddle.",
        "coachingCues": [
            "Stay calm and execute clean mechanics even when tired at 20:35.",
            "Cheer teammates on until the last player hits their target."
        ],
        "commonMistakes": [
            "Letting the challenge drag past 4 minutes — give a fun team reset if needed."
        ],
        "variations": {
            "easierForBronze": "Any clean over-the-net in-bounds serve qualifies.",
            "harderForOr": "Must hit a deep corner zone (Zone 1 or Zone 5) cleanly."
        },
        "phase": "cooldown",
        "targetSkills": ["serve"],
        "recommendedSections": ["bronze", "silver", "or"],
        "durationMinutes": 8,
        "playersMin": 4,
        "playersOptimal": 12,
        "playersMax": 12,
        "coachesNeeded": 1,
        "equipment": ["12 volleyballs", "3 target cones"],
        "courtScene": scene([
            {
                "id": "f1",
                "label": "Serve-Out Finisher",
                "tokens": [
                    tok("p1", "playerA", "1", 9, 34), tok("p2", "playerA", "2", 9, 50), tok("p3", "playerA", "3", 9, 66),
                    tok("cn1", "cone", "", 150, 24), tok("cn2", "cone", "", 150, 50), tok("cn3", "cone", "", 150, 76),
                    tok("c1", "coach", "C", 90, 8), tok("ball", "ball", "", 14, 50),
                ],
                "arrows": [
                    arr("a1", "ball", 16, 50, 148, 24),
                ],
                "zones": [],
            },
        ]),
        "sourceBook": "Rookie Coaches Volleyball Guide & AVCA Skills & Drills",
        "sourceChapter": "Unit 4 & Ch. 10: Ending Practice Positively",
    },
]

# ---------------------------------------------------------------------------
# 2. COACHING KNOWLEDGE ARTICLES (16 guides synthesizing all 10 PDFs)
# ---------------------------------------------------------------------------
KNOWLEDGE_ARTICLES = [
    # --- 6 Technical Skill & Error-Correction Guides (with 0-100 grading rubrics) ---
    {
        "id": "kb-skill-serve",
        "title": "Serving — Technical Checkpoints, Fixes & Grading Rubric",
        "category": "technical_skill",
        "relatedSkills": ["serve"],
        "targetSections": ["bronze", "silver", "or"],
        "summary": "Complete coaching blueprint for teaching overhand float, jump-float, and topspin serves — plus Bronze/Silver/Or 0–100 rating benchmarks.",
        "keyPrinciples": [
            "Pre-serve routine: consistent stance, 2 deep breaths, pick a specific zone or seam before tossing.",
            "Toss precision governs 80% of serve consistency: low, non-spinning lift directly in front of the hitting shoulder.",
            "Float serve: firm open palm contacts dead center with no wrist snap; follow through straight toward target.",
            "Topspin / jump serve: higher toss slightly into court, explosive arm whip with full wrist snap over the ball.",
            "0–100 Player Card Benchmark — Bronze (35–59): gets 60%+ in-bounds; Silver (60–79): 80%+ in-bounds & hits left/right halves on command; Or (80–99): aggressive float/topspin hitting seams & short/deep zones at 85%+."
        ],
        "coachingCues": [
            "Bow-and-arrow draw: elbow high, palm open.",
            "Lift the toss, don't throw it.",
            "Step straight toward your target zone."
        ],
        "commonErrorsAndFixes": [
            {"error": "Ball sails long or sideways out of bounds", "cause": "Toss too high/off-line or swinging across body midline", "correction": "Practice toss-and-drop drills so the ball lands 30 cm ahead of the lead foot every time."},
            {"error": "Ball consistently hits the bottom of the net", "cause": "Contact point too low or hitting elbow dropped", "correction": "Cue 'reach high and punch through the center of the ball'; start 2m closer to the net and back up progressively."},
            {"error": "Inconsistent serve speed under match pressure", "cause": "Decelerating arm swing when nervous", "correction": "Run 24–24 Clutch Serving Pressure drills with a fixed 3-second breathing routine."}
        ],
        "safetyNotes": ["Warm up rotator cuffs and external rotators before full-power jump serves to prevent shoulder impingement."],
        "sourceBook": "Volleyball Skills & Drills (AVCA), Steps to Success (Schmidt), Kröger Volleyball Drills",
        "sourceChapter": "Ch. 1 / Step 1 / Kapitel 1: Aufschlag",
        "tags": ["serve", "float", "topspin", "rubric", "technique"]
    },
    {
        "id": "kb-skill-pass",
        "title": "Passing & Serve-Receive — Technical Checkpoints, Fixes & Grading Rubric",
        "category": "technical_skill",
        "relatedSkills": ["pass"],
        "targetSections": ["bronze", "silver", "or"],
        "summary": "Forearm passing mechanics, platform angling, seam communication, and the official 0–3 serve-receive quality scale.",
        "keyPrinciples": [
            "Ready stance: feet wider than shoulders, knees bent, weight on balls of feet, arms relaxed in front.",
            "Early platform formation: thumbs parallel and pointed down to lock elbows straight and create a flat fleshy surface.",
            "Angle beats swing: drop the inside shoulder toward the setter target box instead of swinging arms upward.",
            "Seam rule: communicate 'MINE!' early; when unsure on a seam between two passers, the player taking the ball on their left/forehand side owns it.",
            "0–100 Player Card Benchmark — Bronze (35–59): keeps easy serves playable; Silver (60–79): averages 1.8–2.1 on 0–3 scale against float serves; Or (80–99): averages 2.2+ under aggressive serves & manages seams/short serves cleanly."
        ],
        "coachingCues": [
            "Feet first, platform early, quiet shoulders.",
            "Drop the inside shoulder toward the setter.",
            "Watch the ball all the way onto your forearms."
        ],
        "commonErrorsAndFixes": [
            {"error": "Ball pops straight back over the net (overpass)", "cause": "Swinging arms past shoulder height or standing upright at contact", "correction": "Hold the follow-through below chest height; absorb serve pace by staying low in the legs."},
            {"error": "Pass shanks sharply to the sideline", "cause": "Uneven arms/elbows bent or swinging hips sideways", "correction": "Lock thumbs down and practice slow-tempo partner midline angle passes."},
            {"error": "Aces dropping between two passers", "cause": "Late seam communication and standing flat-footed", "correction": "Assign explicit seam priority and drill 6-servers vs. 6-passers with mandatory loud calls."}
        ],
        "safetyNotes": ["Keep knees bent and hips low rather than bending purely at the lower back."],
        "sourceBook": "Volleyball Skills & Drills (AVCA), Steps to Success, Coaching Volleyball Technical & Tactical Skills",
        "sourceChapter": "Ch. 2 / Step 2 / Ch. 4: Serve Reception",
        "tags": ["pass", "serve-receive", "platform", "seams", "rubric"]
    },
    {
        "id": "kb-skill-set",
        "title": "Setting — Technical Checkpoints, Fixes & Grading Rubric",
        "category": "technical_skill",
        "relatedSkills": ["set"],
        "targetSections": ["bronze", "silver", "or"],
        "summary": "Overhead hand shape, footwork square-up, neutral posture for front/back deception, and tempo control across Bronze, Silver, and Or.",
        "keyPrinciples": [
            "Beat the ball to the spot: sprint to position, plant right foot slightly forward, square hips/shoulders to Zone 4.",
            "Hand window: thumbs and index fingers form a ball-shaped triangle above the forehead — contact with all 10 finger pads, never palms.",
            "Full-body transfer: smooth leg-to-arm extension finishing with wrists neutral and palms facing the target.",
            "Tactical neutral posture: set front, back, and quick tempo from the exact same contact point to freeze opposing blockers.",
            "0–100 Player Card Benchmark — Bronze (35–59): clean high sets from good passes; Silver (60–79): consistent Zone 4/2 locations & out-of-system bump-sets; Or (80–99): jump-sets, runs 1-tempo middle & pipe, reads opponent MB consistently."
        ],
        "coachingCues": [
            "Get under the ball early — forehead contact window.",
            "Right foot forward, square to left antenna.",
            "Soft hands absorb, legs and arms extend smoothly."
        ],
        "commonErrorsAndFixes": [
            {"error": "Double-contact spin or lift whistles", "cause": "Hands arriving unevenly or dropping below chin height", "correction": "Practice catch-and-push overhead drills keeping thumbs 2 cm apart above the forehead."},
            {"error": "Sets drifting too tight on top of the net", "cause": "Facing the net instead of squaring parallel to the sideline", "correction": "Place a target cone 1m off the net at Zone 4 and square shoulders strictly down the net line."},
            {"error": "Back sets falling short", "cause": "Using only wrists without hip/leg lift", "correction": "Cue 'hips up and forward' and finish arms straight up toward the ceiling."}
        ],
        "safetyNotes": ["Strengthen finger/wrist tolerance gradually; avoid jamming stiff fingers straight into hard driven balls."],
        "sourceBook": "Volleyball Skills & Drills (AVCA), Steps to Success, Kröger Volleyball Drills",
        "sourceChapter": "Ch. 3 / Step 3 / Kapitel 3: Zuspiel",
        "tags": ["set", "setter", "tempo", "footwork", "rubric"]
    },
    {
        "id": "kb-skill-spike",
        "title": "Attacking / Spiking — Technical Checkpoints, Fixes & Grading Rubric",
        "category": "technical_skill",
        "relatedSkills": ["spike"],
        "targetSections": ["bronze", "silver", "or"],
        "summary": "Approach rhythm, vertical jump conversion, bow-and-arrow arm swing, high contact, and smart shot selection vs. the block.",
        "keyPrinciples": [
            "3-step rhythm (L–R–L for right-handers, R–L–R for left-handers): slow directional step, explosive closing two steps converting horizontal speed straight upward.",
            "Double arm swing back on Step 2, violent upward lift on Step 3 to maximize vertical reach.",
            "High elbow draw ('bow and arrow'), guide hand tracks ball, torque hips-chest-shoulder-arm in sequence, snap wrist over the ball for topspin.",
            "Always keep the ball slightly in FRONT of your hitting shoulder so you see both the ball and the opposing block.",
            "0–100 Player Card Benchmark — Bronze (35–59): consistent 3-step approach & clean topspin in-bounds; Silver (60–79): hits cross/line intentionally & transitions off pass; Or (80–99): high reach, reads block, tools hands, executes quick/pipe tempo."
        ],
        "coachingCues": [
            "Slow... FAST-FAST! Explode straight up.",
            "Keep the ball in front of your shoulder.",
            "High elbow, fast whip, snap over the top."
        ],
        "commonErrorsAndFixes": [
            {"error": "Hitting straight into the net tape", "cause": "Jumping underneath the ball (too early) or dropping hitting elbow", "correction": "Delay Step 1 until the ball leaves the setter's hands; keep ball 30 cm in front of hitting shoulder."},
            {"error": "Broad-jumping into the net (net violation)", "cause": "Last closing step doesn't plant heel-to-toe to brake forward momentum", "correction": "Practice 'block-step' landings behind a floor tape line 1m off the net."},
            {"error": "Getting roofed repeatedly on tight/out-of-system sets", "cause": "Swinging downward into a closed block", "correction": "Drill high-hand wipes/tools off the blocker's outside hand and smart deep roll-shots."}
        ],
        "safetyNotes": ["Emphasize balanced two-foot soft landings (Reeser & Bahr Ch. 3 & 13) to protect ACLs and patellar tendons; monitor jump volume."],
        "sourceBook": "Volleyball Skills & Drills (AVCA), Steps to Success, Handbook of Sports Medicine",
        "sourceChapter": "Ch. 4 / Step 4 / Ch. 3: Biomechanics of Jumping",
        "tags": ["spike", "attack", "approach", "arm-swing", "rubric"]
    },
    {
        "id": "kb-skill-block",
        "title": "Blocking — Eye Sequence, Footwork, Penetration & Grading Rubric",
        "category": "technical_skill",
        "relatedSkills": ["block"],
        "targetSections": ["bronze", "silver", "or"],
        "summary": "Read-blocking visual sequence, vertical penetration over the net, double-block seam sealing, and rapid transition off the net.",
        "keyPrinciples": [
            "4-part visual sequence: Ball (pass) -> Setter (location/posture) -> Ball (set arc) -> Hitter (approach angle & shoulder).",
            "Start with hands already high at forehead height and elbows bent — never swing arms down before jumping.",
            "Footwork: 2-step shuffle for short moves, explosive 3-step crossover (open–cross–plant) to close to the pins.",
            "Penetrate hands OVER the net tape, spread fingers wide, seal seams between double blockers, and angle the outside hand inward.",
            "0–100 Player Card Benchmark — Bronze (35–59): safe vertical jump without net faults; Silver (60–79): solid pin timing & basic double-block closing; Or (80–99): disciplined read-blocking, closes seams reliably, funnels hitters into team defense."
        ],
        "coachingCues": [
            "Ball -> Setter -> Ball -> Hitter.",
            "Hands high at start, press OVER the tape.",
            "Pin sets the lane, Middle closes the seam."
        ],
        "commonErrorsAndFixes": [
            {"error": "Frequent net violations", "cause": "Broad-jumping toward the net or swinging arms downward", "correction": "Start an arm's length from the net, jump straight up, and land on the exact takeoff spot."},
            {"error": "Hitters blasting straight through the gap between two blockers", "cause": "Middle blocker stopping half a step short or jumping while drifting", "correction": "Drill 3-step crossover plant until inside shoulders touch before takeoff."},
            {"error": "Ball deflecting sharply out of bounds off outside hand", "cause": "Outside hand facing parallel to sideline instead of turned in", "correction": "Turn outside pinkie slightly toward the opponent's Zone 6 ('seal the antenna')."}
        ],
        "safetyNotes": ["Never drift under the centerline into the opposing hitter's landing zone — ankle sprains are the #1 acute volleyball injury (Reeser & Bahr Ch. 13)."],
        "sourceBook": "Volleyball Skills & Drills (AVCA), Steps to Success, Handbook of Sports Medicine",
        "sourceChapter": "Ch. 5 / Step 5 / Ch. 13: Ankle & Knee Injury Prevention",
        "tags": ["block", "read-block", "penetration", "seams", "rubric"]
    },
    {
        "id": "kb-skill-defense",
        "title": "Digging & Floor Defense — Posture, Reading & Grading Rubric",
        "category": "technical_skill",
        "relatedSkills": ["defense"],
        "targetSections": ["bronze", "silver", "or"],
        "summary": "Low defensive posture, split-step timing, reading hitter shoulders around the block, and safe emergency pursuit.",
        "keyPrinciples": [
            "Rhythm of defense: Base -> Read -> Move while ball is set -> STOP low before hitter contact -> Dig high to center court.",
            "Posture: wide base, hips lower than knees on hard swings, weight slightly forward on balls of feet, forearms relaxed in front.",
            "Look AROUND the block — if you cannot see the hitter's arm and ball clearly, you are hiding in the block's shadow.",
            "Dig target: always high and toward the center of the court (~3m line) so any teammate can step in and set transition offense.",
            "0–100 Player Card Benchmark — Bronze (35–59): chases free balls & holds basic posture; Silver (60–79): stops at contact, digs moderate attacks high; Or (80–99): anticipates tips/seams, absorbs hard swings cleanly, leads vocal defensive unit."
        ],
        "coachingCues": [
            "Stopped and low when the hitter swings!",
            "See the hitter's shoulder around the block.",
            "Dig high to the middle — give your setter time."
        ],
        "commonErrorsAndFixes": [
            {"error": "Hard spikes bouncing wildly into the ceiling or stands", "cause": "Swinging arms upward at a fast-moving ball", "correction": "Cushion hard hits with quiet, slightly pulled-back platform and soft shoulders."},
            {"error": "Getting caught flat-footed on short tips", "cause": "Heels planted heavy and off-blocker failing to release off the net", "correction": "Bounce lightly onto balls of feet on split-step; assign off-blocker to own the 3m tip zone."},
            {"error": "Bruised knees on floor dives", "cause": "Dropping vertically onto knees instead of lunging low onto thigh/hip", "correction": "Teach low step-lunge-roll mechanics progressively before live play."}
        ],
        "safetyNotes": ["Wear knee pads for floor-defense drills and progress from low lunge positions before full extensions."],
        "sourceBook": "Volleyball Skills & Drills (AVCA), Thinking Volleyball, Kröger Volleyball Drills",
        "sourceChapter": "Ch. 6 & 8 / Ch. 5: Team Defense / Kapitel 6: Feldverteidigung",
        "tags": ["defense", "dig", "libero", "posture", "rubric"]
    },

    # --- 4 Tactical Systems Guides ---
    {
        "id": "kb-tactic-offense-42-62-51",
        "title": "Offensive Systems by Section: 4-2 (Bronze), 6-2 (Silver), 5-1 (Or)",
        "category": "tactical_system",
        "relatedSkills": ["set", "spike", "pass"],
        "targetSections": ["bronze", "silver", "or"],
        "summary": "Clear progression of team offensive systems matched directly to Bronze, Silver, and Or sections so players grow seamlessly as they move up.",
        "keyPrinciples": [
            "Bronze — 4-2 System: Two setters positioned opposite each other; whichever setter is in the FRONT row always sets from Zone 3/2, leaving 2 front-row hitters. Simple, zero penetration confusion, maximizes clean 3-contact rallies.",
            "Silver — 6-2 System (or Simple 5-1): Two setters opposite each other; the BACK-row setter penetrates from Zone 1/6/5 to set, giving 3 front-row attackers on every rotation while building setter-hitter versatility.",
            "Or — 5-1 System: One specialized Setter runs the entire offense across all 6 rotations (3 front-row hitters in 3 rotations, 2 front-row hitters + back-row pipe/D-ball in 3 rotations). Maximizes offensive rhythm, quick middle tempo, and setter leadership.",
            "Overlap Rule Reminder: Front-row players cannot cross back-row counterparts; adjacent left/right players cannot cross horizontally until the server contacts the ball."
        ],
        "coachingCues": [
            "Bronze: Front-row setter owns Zone 3 — always build 3 contacts.",
            "Silver: Back-row setter penetrates clean; front-row pin hitters open wide.",
            "Or: Run middle quick + pipe to force opponent blockers into 1-on-1 choices."
        ],
        "commonErrorsAndFixes": [
            {"error": "Players confused about who sets on broken plays", "cause": "No designated backup setter rule", "correction": "Universal club rule: if the Setter takes Ball 1, the Libero or Zone 6/back-right player immediately yells 'I'VE GOT SECOND!'"},
            {"error": "Overlap faults during 5-1 serve-receive", "cause": "Setter leaving early before server contact", "correction": "Practice Rotation 1, 6, and 5 stacks on the Interactive Court Simulator before stepping on court."}
        ],
        "safetyNotes": [],
        "sourceBook": "Coaching Volleyball Technical and Tactical Skills (ASEP) & Thinking Volleyball",
        "sourceChapter": "Ch. 5: Offensive Tactical Skills & Ch. 6: Blueprint for Offense",
        "tags": ["tactics", "4-2", "6-2", "5-1", "offense", "rotations"]
    },
    {
        "id": "kb-tactic-serve-receive",
        "title": "Serve-Receive Formations: W-Formation (Bronze) vs. 3-Passer (Silver/Or)",
        "category": "tactical_system",
        "relatedSkills": ["pass"],
        "targetSections": ["bronze", "silver", "or"],
        "summary": "Spatial guidelines for hiding weak passers, owning seams, handling short serves, and transitioning front-row passers into attack.",
        "keyPrinciples": [
            "W-Formation (5 Passers — Bronze): Covers maximum court with small zones per player; prevents easy aces while players develop passing range.",
            "3-Passer Formation (Silver / Or): Libero + 2 Outside Hitters form a wide flat arc across Zones 5, 6, and 1, freeing the Setter, Middle Blocker, and Opposite to focus on rapid attack transition.",
            "Seam Ownership: Assign explicit left-shoulder priority (or Libero priority) before every match so zero serves drop untouched between passers.",
            "Short-Serve Defense: Front-row passers or setter-side players stay alert for drop serves; passing short serves forward into Zone 2/3 keeps the quick middle alive."
        ],
        "coachingCues": [
            "Check your neighbors before the whistle — no empty gaps.",
            "Loud early call: 'MINE!' or 'SHORT!'",
            "Front-row passer: pass cleanly first, THEN peel back to approach."
        ],
        "commonErrorsAndFixes": [
            {"error": "Middle Blocker getting targeted on serve-receive", "cause": "MB lingering in passing lanes instead of tucking safely near the net/sideline", "correction": "Tuck MB near the net line out of the primary passing arc while staying legal on overlap."}
        ],
        "safetyNotes": [],
        "sourceBook": "Coaching Volleyball Technical and Tactical Skills (ASEP) & Coaching Youth Volleyball",
        "sourceChapter": "Ch. 5 & Unit 8: Serve-Receive Alignments",
        "tags": ["serve-receive", "w-formation", "3-passer", "tactics"]
    },
    {
        "id": "kb-tactic-team-defense",
        "title": "Team Defense: Perimeter vs. Rotational Systems",
        "category": "tactical_system",
        "relatedSkills": ["defense", "block"],
        "targetSections": ["silver", "or"],
        "summary": "How to align the 4 non-blocking defenders around a 2-player pin block depending on opposing hitting power and tip frequency.",
        "keyPrinciples": [
            "Perimeter Defense (Best default for Silver & Or): Backcourt defenders stay deep along the outer perimeter (Zones 5, 6, 1) while the off-blocker drops off the net to cover tips and sharp cross-court shots. Ideal against hard-hitting opponents.",
            "Rotational Defense (Aggressive tip/line coverage — Or): Line defender (Zone 1 or 5) pushes up tight behind the block to swallow tips, Zone 6 rotates deep down the line, and the opposite wing takes deep cross-court.",
            "Universal Rule: Blockers must commit cleanly to their lane (e.g., seal Line) so backcourt defenders never guess where the block will be.",
            "Free-Ball Transition: The instant an opponent sends an easy free ball, front-row blockers peel off to the 3m line while backcourt shifts to 3-passer receive."
        ],
        "coachingCues": [
            "Block sets the wall; defense wraps around the open lanes.",
            "Off-blocker owns the 3m tip zone — never stand watching at the net!",
            "Shout 'FREE!' early to pull blockers into attack transition."
        ],
        "commonErrorsAndFixes": [
            {"error": "Opponent scoring endlessly with soft tips behind the block", "cause": "Off-blocker not releasing off the net and perimeter defenders too deep", "correction": "Move off-blocker 3m off the net into the middle-front tip pocket or switch temporarily to Rotational Defense."}
        ],
        "safetyNotes": [],
        "sourceBook": "Thinking Volleyball (Mike Hebert) & AVCA Volleyball Skills & Drills",
        "sourceChapter": "Ch. 5: Thinking About Team Defense & Ch. 8: Playing Defense",
        "tags": ["defense", "perimeter", "rotational", "blocking", "tactics"]
    },
    {
        "id": "kb-tactic-hitter-coverage",
        "title": "Hitter Coverage & Second-Chance Transition",
        "category": "tactical_system",
        "relatedSkills": ["defense", "spike"],
        "targetSections": ["bronze", "silver", "or"],
        "summary": "Turning blocked attacks into second-chance points with disciplined 3-2 or 2-3 coverage arcs behind every hitter.",
        "keyPrinciples": [
            "Every time a teammate attacks against a block, the other 5 players immediately move into two concentric coverage arcs (3 close players 2–3m behind the hitter for sharp blocks; 2 deeper players for high rebounds).",
            "Low posture with hands ready — blocked balls come back fast and downward.",
            "Setter always covers the inner middle pocket behind an outside/opposite swing unless covering a quick middle."
        ],
        "coachingCues": [
            "Never be a spectator when your teammate jumps!",
            "Get low inside 3 meters — expect the ball to come straight back.",
            "Pop blocked balls high to center court for an immediate re-attack."
        ],
        "commonErrorsAndFixes": [
            {"error": "Team loses easy points on straight-down blocks", "cause": "Teammates standing upright watching the spike", "correction": "Run 'Receive Serve, Attack, and Cover' where coach tosses surprise block rebounds."}
        ],
        "safetyNotes": [],
        "sourceBook": "Volleyball Skills & Drills (AVCA) & The Volleyball Coaching Bible Vol. II",
        "sourceChapter": "Ch. 7 & Part Three: Team Offense & Coverage",
        "tags": ["coverage", "transition", "offense", "defense"]
    },

    # --- 3 Practice Planning & Multi-Coach Methodology Guides ---
    {
        "id": "kb-practice-105min-blueprint",
        "title": "Designing High-Impact 105-Minute Sessions (19:00–20:45)",
        "category": "practice_design",
        "relatedSkills": ["serve", "pass", "set", "spike", "block", "defense"],
        "targetSections": ["bronze", "silver", "or"],
        "summary": "Structuring a 1h45 (105-minute) evening volleyball training for up to 12 players per section using the Games Approach & high-touch principles.",
        "keyPrinciples": [
            "Ideal 105-Minute Time Budget (19:00–20:45): 15 min Dynamic Warmup + Ball Control (19:00–19:15) -> 20 min Primary Technical Focus (19:15–19:35) -> 20 min Tactical / Situational Application (19:35–19:55) -> 20 min Competitive Small-Sided or Wash Game (19:55–20:15) -> 20 min Full 6v6 Themed Scrimmage (20:15–20:35) -> 10 min Cooldown & Debrief (20:35–20:45).",
            "Maximize touches per player: avoid long single-file lines! With 12 players on one court, split into 2 halves, 4 triangles of 3, or 3 teams of 4 during technical blocks.",
            "Whole–Part–Whole Pedagogy (ASEP): let players experience a game context, isolate the broken skill for 15 minutes, then immediately test it back in a game.",
            "Water breaks: plan 2 quick 60-second hydration pauses (at ~19:35 and ~20:15) so transition energy stays sharp."
        ],
        "coachingCues": [
            "Explain every drill in under 45 seconds — demonstrate visually on the Court Simulator!",
            "Keep at least 80% of the 105 minutes in active ball contact.",
            "Match drill complexity to tonight's actual player count (e.g., 9 vs. 12 players)."
        ],
        "commonErrorsAndFixes": [
            {"error": "Running out of time before live 6v6 scrimmage", "cause": "Over-explaining technical drills or letting warmup run 25 minutes", "correction": "Use MyVolley's 105-min timeline clock with strict start/end timestamps per block."},
            {"error": "Players standing cold waiting in line", "cause": "One-ball single-line drills for 12 players", "correction": "Use multi-ball butterfly/triangle setups or parallel narrow courts."}
        ],
        "safetyNotes": ["Never jump straight into full-power spiking without at least 12–15 minutes of dynamic warmup and progressive hitting."],
        "sourceBook": "Coaching Volleyball Technical and Tactical Skills (ASEP) & AVCA Skills & Drills",
        "sourceChapter": "Ch. 8: Practice Plans & Ch. 10: Practicing",
        "tags": ["practice-plan", "105-min", "session-design", "pedagogy"]
    },
    {
        "id": "kb-practice-coach-handoff",
        "title": "Multi-Coach Rotation & Weekly Section Continuity",
        "category": "practice_design",
        "relatedSkills": ["pass", "set", "spike", "defense"],
        "targetSections": ["bronze", "silver", "or"],
        "summary": "Best practices for clubs where multiple coaches rotate weekly across Bronze, Silver, and Or sections — ensuring seamless progression without repeating drills.",
        "keyPrinciples": [
            "Check the Previous Training Handoff before planning: review the last 2 trainings for that specific section (skills worked on, drills run, and the previous coach's Shared Coach Note).",
            "Build 2-week micro-themes per section (e.g., Week 1: Serve-Receive Mechanics -> Week 2: Serve-Receive into Outside Attack & Coverage) so players actually retain skills.",
            "Separate Shared Coach Notes (objective group progress, specific rotation weaknesses, what to follow up on next week) from Personal Notes (your own coaching reflections, experimental ideas, or personal view of a drill).",
            "Track player tier readiness objectively using the 6-stat Player Card so moving a player from Bronze -> Silver or Silver -> Or feels fair and transparent across all coaches."
        ],
        "coachingCues": [
            "Log your Shared Coach Note within 15 minutes of 20:45 while observations are fresh.",
            "Always leave 1 concrete 'Next Week Recommendation' for whichever coach takes this section next."
        ],
        "commonErrorsAndFixes": [
            {"error": "Silver section accidentally does Serve-Receive 3 weeks in a row with 3 different coaches", "cause": "Coaches planning in isolation without checking prior logs", "correction": "Always inspect MyVolley's Previous Training Handoff panel before picking exercises."}
        ],
        "safetyNotes": [],
        "sourceBook": "The Volleyball Coaching Bible Vol. II & Thinking Volleyball (Mike Hebert)",
        "sourceChapter": "Part 1: Coaching Priorities & Ch. 2: Structuring the Program",
        "tags": ["coaching-staff", "handoff", "continuity", "culture"]
    },
    {
        "id": "kb-practice-feedback-culture",
        "title": "Growth Mindset, Cueing & Positive Gym Culture",
        "category": "practice_design",
        "relatedSkills": ["pass", "serve", "spike"],
        "targetSections": ["bronze", "silver", "or"],
        "summary": "Evidence-based coaching communication: concise external cues, personal-best progression mindset, and high-trust team environments.",
        "keyPrinciples": [
            "Keep verbal corrections short (1 cue at a time) and positive ('Hit high off the top hand' instead of 'Don't hit into the block!').",
            "Evaluate players primarily against their own previous baseline (stat history progression) rather than only ranking them against the strongest player.",
            "Reward effort, loud communication, and brave mistakes during learning drills so players develop a growth mindset.",
            "Use visual demonstrations (Interactive Court Simulator + quick live demo) — players absorb spatial placement 3x faster visually than verbally."
        ],
        "coachingCues": [
            "Tell players what TO do, not what NOT to do.",
            "Praise loud communication and hustle even on lost rallies."
        ],
        "commonErrorsAndFixes": [
            {"error": "Players freeze up and play timidly after a mistake", "cause": "Over-coaching every single touch from the sideline", "correction": "Let 2–3 reps play out naturally, then give one crisp, actionable cue during a brief pause."}
        ],
        "safetyNotes": [],
        "sourceBook": "The Volleyball Coaching Bible Vol. II (Becky Schmidt / Jamie Morrison) & Thinking Volleyball",
        "sourceChapter": "Ch. 3–4: Positive Team Culture & Growth Mindset; Ch. 7–8: Gym Culture & Trust",
        "tags": ["culture", "communication", "growth-mindset", "feedback"]
    },

    # --- 2 Sports Medicine, Conditioning & Injury Prevention Guides ---
    {
        "id": "kb-med-injury-prevention",
        "title": "Volleyball Injury Prevention: Ankles, Jumper's Knee & Shoulders",
        "category": "sports_medicine",
        "relatedSkills": ["spike", "block", "serve"],
        "targetSections": ["bronze", "silver", "or"],
        "summary": "Practical sports-medicine guidelines from FIVB/IOC research (Reeser & Bahr) to keep recreational and competitive players healthy all season.",
        "keyPrinciples": [
            "Ankle Sprains (#1 acute volleyball injury): Most occur landing on another player's foot under the net after blocking or attacking. Enforce strict centerline discipline and add single-leg balance/proprioception in warm-ups.",
            "Patellar Tendinopathy ('Jumper's Knee'): Driven by sudden spikes in jump volume and stiff landings. Progress jump load gradually, coach soft two-foot hip-hinge landings, and avoid back-to-back 60-minute max-jump hitting blocks.",
            "Shoulder Overuse (Spikers & Jump Servers): Caused by rotator cuff fatigue and scapular weakness. Always include 4 minutes of scapular/external-rotation activation before swinging.",
            "Finger Sprains: Keep fingers firm and spread (not relaxed/pointing straight at the ball) when blocking."
        ],
        "coachingCues": [
            "Soft two-foot landings — absorb shock with hips and ankles.",
            "Respect the centerline on every block and approach.",
            "Never hit 100% power until your shoulder is thoroughly warmed up."
        ],
        "commonErrorsAndFixes": [
            {"error": "Players reporting knee soreness after evening sessions", "cause": "Excessive consecutive hitting reps without soft-landing cues or cooldown", "correction": "Alternate jumping drills (Block/Spike) with low-impact ball-control drills (Serve/Pass/Set) inside the 105-min plan."}
        ],
        "safetyNotes": [
            "Immediately stop any player with sharp joint pain, ankle swelling, or dizziness.",
            "Ensure court floor is dry and wiped promptly after dives/sweat."
        ],
        "sourceBook": "Handbook of Sports Medicine and Science: Volleyball (Reeser & Bahr)",
        "sourceChapter": "Ch. 8–14: Injury Epidemiology, Prevention, Shoulder, Knee & Ankle",
        "tags": ["injury-prevention", "warmup", "shoulder", "knee", "ankle", "safety"]
    },
    {
        "id": "kb-med-energy-hydration",
        "title": "Energy Demands, Hydration & 19:00–20:45 Evening Pacing",
        "category": "sports_medicine",
        "relatedSkills": ["defense", "spike", "block"],
        "targetSections": ["bronze", "silver", "or"],
        "summary": "Managing anaerobic work-to-rest ratios, fatigue drop-offs, and hydration during late-evening 105-minute indoor gym sessions.",
        "keyPrinciples": [
            "Volleyball is an explosive alactic-anaerobic sport: average rallies last 6–9 seconds followed by 12–15 seconds of recovery.",
            "Avoid long continuous jogging laps — condition players with short, explosive 10–30 second volleyball-specific rallies and sprints.",
            "Evening 19:00–20:45 sessions follow a full workday/school day: mental focus peaks in the first 60 minutes, so place complex NEW technical learning early (19:15–19:45) and high-energy competitive games later (19:55–20:35).",
            "Hydration: schedule two 60-second water breaks (around 19:35 and 20:15); even 2% dehydration degrades reaction time and vertical jump height."
        ],
        "coachingCues": [
            "Teach new technical skills while minds and legs are fresh (19:15–19:45).",
            "Short explosive bursts beat slow endurance slogs."
        ],
        "commonErrorsAndFixes": [
            {"error": "Sloppy errors and injuries spiking after 20:20", "cause": "Dehydration and front-loaded fatigue from exhausting early conditioning", "correction": "Keep warm-up energizing (not exhausting) and schedule structured water breaks."}
        ],
        "safetyNotes": ["Remind players to drink water before arriving at 19:00 and during planned breaks."],
        "sourceBook": "Handbook of Sports Medicine and Science: Volleyball (Reeser & Bahr)",
        "sourceChapter": "Ch. 2, 4 & 5: Energy Demands, Peak Conditioning & Hydration",
        "tags": ["conditioning", "hydration", "energy", "evening-session"]
    },

    # --- 1 Rules, Court Dimensions & Glossary Reference ---
    {
        "id": "kb-rules-court-glossary",
        "title": "Official Volleyball Court Dimensions, Zones, Rules & Glossary",
        "category": "rules_glossary",
        "relatedSkills": ["serve", "pass", "set", "spike", "block", "defense"],
        "targetSections": ["bronze", "silver", "or"],
        "summary": "Quick coaching reference for FIVB regulation court measurements, zone numbering (1–6), net heights, rotation/overlap rules, and key terminology.",
        "keyPrinciples": [
            "Regulation Court: 18m long × 9m wide, divided into two 9m × 9m halves by the centerline/net. Attack line (3m line) sits 3 meters from the centerline on each side.",
            "Official Net Heights: Men 2.43 m | Women 2.24 m | Youth/Mixed recreational adjustable per club standard.",
            "Zone Numbering (counter-clockwise from serving spot): Zone 1 (Back-Right / Server), Zone 2 (Front-Right), Zone 3 (Front-Center), Zone 4 (Front-Left), Zone 5 (Back-Left), Zone 6 (Back-Center). Players ROTATE CLOCKWISE when winning the serve!",
            "Core Rules: Max 3 team contacts (block touch does NOT count as one of the 3); back-row players may attack only if taking off behind the 3m line; ball may touch the net on serves and rallies; Libero wears contrasting jersey and cannot attack above net height or overhand-set a front-zone attacker from inside the 3m line.",
            "Quick Glossary: Ace (unreturned serve) · Side-out (receiving team wins rally & serve) · Pipe (Zone 6 back-row attack) · Pancake (flat-hand floor save) · Tool/Wipe (intentional deflection off blocker's hands) · Free ball (easy high ball returned without attack) · Overpass (serve-receive accidentally crossing the net)."
        ],
        "coachingCues": [
            "Zones count counter-clockwise (1->2->3->4->5->6), teams rotate CLOCKWISE (2->1->6->5->4->3).",
            "Block touch does not count as team touch #1."
        ],
        "commonErrorsAndFixes": [
            {"error": "Bronze players rotating counter-clockwise by mistake", "cause": "Confusing zone numbers with rotation direction", "correction": "Use the Court Simulator zone overlay to show clockwise rotation step-by-step."}
        ],
        "safetyNotes": [],
        "sourceBook": "Volleyball (Tutorials Point) & Rookie Coaches Volleyball Guide",
        "sourceChapter": "Sections 2–6 & Unit 6: Rules, Court & Officiating",
        "tags": ["rules", "court-dimensions", "zones", "glossary", "libero"]
    },
]

# ---------------------------------------------------------------------------
# 3. STANDALONE TACTICAL COURT PRESETS (8 multi-frame animated scenes)
# ---------------------------------------------------------------------------
COURT_SCENES = [
    {
        "id": "scene-51-rot1-receive",
        "title": "5-1 Serve-Receive (Rotation 1 -> 3-Option Attack)",
        "category": "offense",
        "recommendedSections": ["or", "silver"],
        "description": "Setter penetrates from Zone 1 behind the Opposite while Libero + 2 Outsides pass in a 3-passer arc, opening OH, MB quick, and OPP.",
        "scene": scene([
            {
                "id": "f1",
                "label": "1. Pre-Serve Overlap Stack",
                "tokens": [
                    tok("s", "playerA", "S", 52, 78), tok("op", "playerA", "OP", 78, 78),
                    tok("mb", "playerA", "MB", 76, 46), tok("oh1", "playerA", "OH1", 56, 22),
                    tok("l", "playerA", "L", 34, 28), tok("oh2", "playerA", "OH2", 32, 54),
                    tok("sv", "playerB", "Sv", 170, 30), tok("b", "ball", "", 166, 30),
                ],
                "arrows": [
                    arr("a1", "attack", 164, 30, 36, 54),
                    arr("a2", "move", 52, 76, 78, 60),
                ],
                "zones": [],
            },
            {
                "id": "f2",
                "label": "2. Setter Penetrates & Pass Arrives",
                "tokens": [
                    tok("s", "playerA", "S", 78, 60), tok("op", "playerA", "OP", 62, 82),
                    tok("mb", "playerA", "MB", 64, 48), tok("oh1", "playerA", "OH1", 58, 16),
                    tok("l", "playerA", "L", 36, 28), tok("oh2", "playerA", "OH2", 34, 54),
                    tok("sv", "playerB", "D1", 146, 30), tok("b", "ball", "", 76, 58),
                ],
                "arrows": [
                    arr("a1", "ball", 36, 54, 76, 58),
                    arr("a2", "move", 58, 16, 78, 18),
                    arr("a3", "move", 64, 48, 80, 48),
                    arr("a4", "move", 62, 82, 78, 80),
                ],
                "zones": [zone("z1", 70, 50, 16, 18, "Target", "rgba(16,185,129,0.22)")],
            },
            {
                "id": "f3",
                "label": "3. Set Outside & Full Coverage",
                "tokens": [
                    tok("s", "playerA", "S", 68, 42), tok("op", "playerA", "OP", 62, 68),
                    tok("mb", "playerA", "MB", 72, 32), tok("oh1", "playerA", "OH1", 80, 18),
                    tok("l", "playerA", "L", 52, 26), tok("oh2", "playerA", "OH2", 44, 46),
                    tok("sv", "playerB", "D1", 146, 30), tok("b", "ball", "", 84, 18),
                ],
                "arrows": [
                    arr("a1", "ball", 78, 58, 80, 18),
                    arr("a2", "attack", 84, 18, 146, 70),
                ],
                "zones": [],
            },
        ]),
    },
    {
        "id": "scene-w-formation-bronze",
        "title": "W-Formation Serve-Receive (Bronze 4-2)",
        "category": "receive",
        "recommendedSections": ["bronze"],
        "description": "5-passer W-formation giving Bronze players clear, small passing zones with Front-Row Setter anchored in Zone 3.",
        "scene": scene([
            {
                "id": "f1",
                "label": "1. W-Shape Ready",
                "tokens": [
                    tok("s", "playerA", "S", 80, 50),
                    tok("p4", "playerA", "4", 60, 22), tok("p2", "playerA", "2", 60, 78),
                    tok("p5", "playerA", "5", 32, 24), tok("p6", "playerA", "6", 46, 50), tok("p1", "playerA", "1", 32, 76),
                    tok("sv", "playerB", "Sv", 170, 50), tok("b", "ball", "", 166, 50),
                ],
                "arrows": [arr("a1", "ball", 164, 50, 48, 50)],
                "zones": [],
            },
            {
                "id": "f2",
                "label": "2. Pass High to Zone 3 & Wing Transition",
                "tokens": [
                    tok("s", "playerA", "S", 80, 50),
                    tok("p4", "playerA", "4", 64, 18), tok("p2", "playerA", "2", 64, 82),
                    tok("p5", "playerA", "5", 34, 28), tok("p6", "playerA", "6", 46, 50), tok("p1", "playerA", "1", 34, 72),
                    tok("sv", "playerB", "D", 142, 50), tok("b", "ball", "", 78, 50),
                ],
                "arrows": [
                    arr("a1", "ball", 48, 50, 78, 50),
                    arr("a2", "ball", 78, 50, 78, 20),
                    arr("a3", "move", 64, 18, 78, 20),
                ],
                "zones": [],
            },
        ]),
    },
    {
        "id": "scene-perimeter-defense",
        "title": "Perimeter Defense vs. Outside Attack (Zone 4)",
        "category": "defense",
        "recommendedSections": ["silver", "or"],
        "description": "Double block seals the line at Zone 2 while off-blocker drops to 3m tip pocket and backcourt holds the deep perimeter.",
        "scene": scene([
            {
                "id": "f1",
                "label": "1. Base Defensive Positions",
                "tokens": [
                    tok("b4", "playerA", "OH", 84, 24), tok("mb", "playerA", "MB", 84, 50), tok("b2", "playerA", "OP", 84, 76),
                    tok("d5", "playerA", "L", 40, 26), tok("d6", "playerA", "D6", 28, 50), tok("d1", "playerA", "D1", 40, 74),
                    tok("s", "playerB", "S", 104, 44), tok("att", "playerB", "OH", 112, 80), tok("b", "ball", "", 104, 44),
                ],
                "arrows": [
                    arr("a1", "ball", 104, 46, 100, 78),
                    arr("a2", "move", 84, 52, 84, 70),
                    arr("a3", "move", 84, 24, 66, 36),
                ],
                "zones": [],
            },
            {
                "id": "f2",
                "label": "2. Perimeter Set & Funnel Dig",
                "tokens": [
                    tok("b4", "playerA", "OH", 66, 36), tok("mb", "playerA", "MB", 84, 70), tok("b2", "playerA", "OP", 84, 78),
                    tok("d5", "playerA", "L", 42, 26), tok("d6", "playerA", "D6", 26, 56), tok("d1", "playerA", "D1", 46, 78),
                    tok("s", "playerB", "S", 104, 44), tok("att", "playerB", "OH", 100, 78), tok("b", "ball", "", 98, 78),
                ],
                "arrows": [
                    arr("a1", "attack", 98, 78, 44, 26),
                    arr("a2", "ball", 44, 26, 74, 56),
                ],
                "zones": [zone("z1", 56, 72, 26, 16, "Block Shadow", "rgba(100,116,139,0.28)")],
            },
        ]),
    },
    {
        "id": "scene-rotational-defense",
        "title": "Rotational Defense vs. Outside Attack (Tip-Heavy Teams)",
        "category": "defense",
        "recommendedSections": ["or"],
        "description": "Line defender pushes up behind the block for tips, Zone 6 rotates down the line, and opposite wing takes deep cross-court.",
        "scene": scene([
            {
                "id": "f1",
                "label": "1. Base Position",
                "tokens": [
                    tok("b4", "playerA", "OH", 84, 24), tok("mb", "playerA", "MB", 84, 50), tok("b2", "playerA", "OP", 84, 76),
                    tok("d5", "playerA", "L", 40, 26), tok("d6", "playerA", "D6", 28, 50), tok("d1", "playerA", "D1", 40, 74),
                    tok("att", "playerB", "OH", 100, 78), tok("b", "ball", "", 102, 48),
                ],
                "arrows": [
                    arr("a1", "move", 40, 74, 62, 74),
                    arr("a2", "move", 28, 50, 26, 74),
                    arr("a3", "move", 40, 26, 30, 38),
                    arr("a4", "move", 84, 24, 64, 34),
                ],
                "zones": [],
            },
            {
                "id": "f2",
                "label": "2. Rotated Alignment",
                "tokens": [
                    tok("b4", "playerA", "OH", 64, 34), tok("mb", "playerA", "MB", 84, 70), tok("b2", "playerA", "OP", 84, 78),
                    tok("d5", "playerA", "L", 30, 38), tok("d6", "playerA", "D6", 26, 74), tok("d1", "playerA", "D1", 62, 74),
                    tok("att", "playerB", "OH", 100, 78), tok("b", "ball", "", 98, 78),
                ],
                "arrows": [
                    arr("a1", "ball", 98, 78, 66, 72),
                    arr("a2", "attack", 98, 78, 32, 38),
                ],
                "zones": [zone("z1", 54, 64, 22, 20, "Tip Coverage", "rgba(245,158,11,0.22)")],
            },
        ]),
    },
    {
        "id": "scene-freeball-transition",
        "title": "Free-Ball Defensive Transition -> 3-Option Attack",
        "category": "transition",
        "recommendedSections": ["bronze", "silver", "or"],
        "description": "Visualizes the instant release of front-row blockers to the 3m line while backcourt drops into a 3-passer receive formation.",
        "scene": scene([
            {
                "id": "f1",
                "label": "1. 'FREE BALL!' Call",
                "tokens": [
                    tok("oh", "playerA", "OH", 84, 24), tok("mb", "playerA", "MB", 84, 50), tok("op", "playerA", "OP", 84, 76),
                    tok("l", "playerA", "L", 40, 26), tok("d6", "playerA", "D6", 28, 50), tok("s", "playerA", "S", 42, 74),
                    tok("b", "ball", "", 130, 50),
                ],
                "arrows": [
                    arr("a1", "move", 84, 24, 58, 16),
                    arr("a2", "move", 84, 50, 64, 48),
                    arr("a3", "move", 84, 76, 60, 82),
                    arr("a4", "move", 42, 74, 78, 60),
                    arr("a5", "ball", 130, 50, 32, 50),
                ],
                "zones": [],
            },
            {
                "id": "f2",
                "label": "2. Ready for 3-Option Attack",
                "tokens": [
                    tok("oh", "playerA", "OH", 58, 16), tok("mb", "playerA", "MB", 64, 48), tok("op", "playerA", "OP", 60, 82),
                    tok("l", "playerA", "L", 34, 28), tok("d6", "playerA", "D6", 32, 50), tok("s", "playerA", "S", 78, 60),
                    tok("b", "ball", "", 76, 58),
                ],
                "arrows": [
                    arr("a1", "ball", 32, 50, 76, 58),
                    arr("a2", "ball", 78, 58, 80, 18),
                    arr("a3", "ball", 78, 58, 80, 48),
                    arr("a4", "ball", 78, 58, 80, 80),
                ],
                "zones": [],
            },
        ]),
    },
    {
        "id": "scene-butterfly-drill",
        "title": "Butterfly Warmup Flow (12 Players)",
        "category": "drill",
        "recommendedSections": ["bronze", "silver", "or"],
        "description": "Shows exact server -> passer -> target movement paths on both halves so 12 players run nonstop without collisions.",
        "scene": scene([
            {
                "id": "f1",
                "label": "1. Serve & Pass",
                "tokens": [
                    tok("sv1", "playerB", "Sv1", 170, 26), tok("sv2", "playerB", "Sv2", 170, 74),
                    tok("p1", "playerA", "P1", 34, 28), tok("p2", "playerA", "P2", 34, 72),
                    tok("t1", "playerA", "T1", 76, 36), tok("t2", "playerA", "T2", 76, 64),
                    tok("b1", "ball", "", 166, 26), tok("b2", "ball", "", 166, 74),
                ],
                "arrows": [
                    arr("a1", "ball", 164, 26, 36, 28),
                    arr("a2", "ball", 36, 28, 74, 36),
                    arr("a3", "ball", 164, 74, 36, 72),
                    arr("a4", "ball", 36, 72, 74, 64),
                ],
                "zones": [],
            },
            {
                "id": "f2",
                "label": "2. Rotate Stations",
                "tokens": [
                    tok("sv1", "playerB", "Sv1", 110, 26), tok("sv2", "playerB", "Sv2", 110, 74),
                    tok("p1", "playerA", "P1", 76, 36), tok("p2", "playerA", "P2", 76, 64),
                    tok("t1", "playerA", "T1", 150, 16), tok("t2", "playerA", "T2", 150, 84),
                    tok("b1", "ball", "", 76, 36), tok("b2", "ball", "", 76, 64),
                ],
                "arrows": [
                    arr("a1", "move", 34, 28, 74, 36),
                    arr("a2", "move", 78, 36, 168, 26),
                    arr("a3", "move", 34, 72, 74, 64),
                    arr("a4", "move", 78, 64, 168, 74),
                ],
                "zones": [],
            },
        ]),
    },
    {
        "id": "scene-double-block-coverage",
        "title": "Double Block & 3-2 Hitter Coverage",
        "category": "offense",
        "recommendedSections": ["silver", "or"],
        "description": "Illustrates concentric 3-close / 2-deep coverage arcs behind an outside attacker facing a closed double block.",
        "scene": scene([
            {
                "id": "f1",
                "label": "Attack & Concentric Coverage Arcs",
                "tokens": [
                    tok("oh", "playerA", "OH", 80, 18),
                    tok("c1", "playerA", "MB", 70, 32), tok("c2", "playerA", "S", 64, 44), tok("c3", "playerA", "L", 54, 24),
                    tok("d1", "playerA", "P6", 40, 44), tok("d2", "playerA", "OP", 48, 66),
                    tok("b1", "playerB", "B1", 96, 18), tok("b2", "playerB", "B2", 96, 26),
                    tok("ball", "ball", "", 84, 18),
                ],
                "arrows": [
                    arr("a1", "attack", 84, 18, 94, 20),
                    arr("a2", "ball", 94, 20, 64, 34),
                ],
                "zones": [
                    zone("z1", 50, 14, 26, 34, "Close Cover", "rgba(245,158,11,0.22)"),
                    zone("z2", 34, 36, 24, 36, "Deep Cover", "rgba(37,99,235,0.16)"),
                ],
            },
        ]),
    },
    {
        "id": "scene-3player-pepper",
        "title": "3-Player Rotating Pepper Triangle",
        "category": "drill",
        "recommendedSections": ["bronze", "silver", "or"],
        "description": "Classic 3-person continuous dig -> set -> controlled downball triangle with instant role rotation.",
        "scene": scene([
            {
                "id": "f1",
                "label": "1. Downball -> Dig -> Set",
                "tokens": [
                    tok("p1", "playerA", "Hit", 74, 50), tok("p2", "playerA", "Dig", 32, 30), tok("p3", "playerA", "Set", 44, 72),
                    tok("b", "ball", "", 70, 50),
                ],
                "arrows": [
                    arr("a1", "attack", 70, 50, 34, 30),
                    arr("a2", "ball", 34, 30, 44, 70),
                    arr("a3", "ball", 44, 70, 72, 50),
                ],
                "zones": [],
            },
            {
                "id": "f2",
                "label": "2. Rotate Clockwise After Contact",
                "tokens": [
                    tok("p1", "playerA", "Dig", 32, 30), tok("p2", "playerA", "Set", 44, 72), tok("p3", "playerA", "Hit", 74, 50),
                    tok("b", "ball", "", 70, 50),
                ],
                "arrows": [
                    arr("a1", "move", 72, 48, 36, 32),
                    arr("a2", "move", 34, 34, 42, 68),
                    arr("a3", "move", 48, 70, 72, 52),
                ],
                "zones": [],
            },
        ], show_zones=False),
    },
]

# ---------------------------------------------------------------------------
# 4. 105-MINUTE (19:00-20:45) TRAINING TEMPLATES (Bronze / Silver / Or)
# ---------------------------------------------------------------------------
EXERCISE_BY_ID = {e["id"]: e for e in EXERCISES}


def make_block(idx, ex_id, duration_override=None, note=""):
    ex = EXERCISE_BY_ID[ex_id]
    return {
        "blockId": f"b-{idx}",
        "exerciseId": ex["id"],
        "title": ex["title"],
        "phase": ex["phase"],
        "targetSkills": ex["targetSkills"],
        "durationMinutes": duration_override if duration_override is not None else ex["durationMinutes"],
        "customNotes": note,
    }


TRAINING_TEMPLATES = [
    {
        "id": "tpl-bronze-foundations",
        "title": "Bronze Foundations — Serve, W-Receive & 3-Contact Rhythm",
        "section": "bronze",
        "targetDurationMinutes": 105,
        "focusSkills": ["serve", "pass", "set"],
        "summary": "Balanced 19:00–20:45 Bronze session emphasizing safe warm-up, repeatable overhand serves, clean forearm platform angles, and 3-contact rally building.",
        "blocks": [
            make_block(1, "ex-warmup-dynamic-prehab", 15, "Focus on soft two-foot landings and light shoulder mobility."),
            make_block(2, "ex-serve-topspin-mechanics", 15, "Start at 5m line and back up after 3 clean serves."),
            make_block(3, "ex-pass-angle-drop-step", 15, "Emphasize thumbs down & dropping the inside shoulder."),
            make_block(4, "ex-pass-w-formation-bronze", 15, "Coach tosses free balls first, then easy serves."),
            make_block(5, "ex-set-triangle-hands", 15, "Keep sets high to Zone 4 so hitters have time."),
            make_block(6, "ex-game-bronze-mini-3v3-catch-set", 20, "Two parallel 3v3 courts; +1 bonus point for every 3-contact play."),
            make_block(7, "ex-cooldown-stretch-debrief", 10, "Quick stretches + ask 2 players for one takeaway."),
        ],
    },
    {
        "id": "tpl-silver-receive-attack",
        "title": "Silver Core — Serve-Receive, Transition & Team Wash",
        "section": "silver",
        "targetDurationMinutes": 105,
        "focusSkills": ["pass", "spike", "block", "defense"],
        "summary": "High-touch 19:00–20:45 Silver blueprint connecting live serve-receive directly into pin attacking, double-block closing, and competitive Wash rallies.",
        "blocks": [
            make_block(1, "ex-warmup-butterflies", 15, "Keep 3 balls moving smoothly with loud calls."),
            make_block(2, "ex-pass-serve-receive-points", 15, "Goal: 2.0+ average on the 0–3 passing scale."),
            make_block(3, "ex-spike-incoming-transition", 15, "Finish pass cleanly, then peel behind the 3m line fast."),
            make_block(4, "ex-block-double-close-footwork", 15, "Pin holds line; Middle executes 3-step crossover to seal seam."),
            make_block(5, "ex-pass-receive-attack-cover", 15, "All non-hitters sprint into tight coverage semicircle."),
            make_block(6, "ex-game-team-wash", 20, "Must win Serve + Free Ball to earn 1 Wash point."),
            make_block(7, "ex-cooldown-stretch-debrief", 10, "Shoulder/calf stretch + log Shared & Personal notes."),
        ],
    },
    {
        "id": "tpl-or-high-tempo",
        "title": "Or Performance — Quick Offense, Block Channeling & Transition",
        "section": "or",
        "targetDurationMinutes": 105,
        "focusSkills": ["spike", "set", "block", "defense", "serve"],
        "summary": "Match-intensity 19:00–20:45 Or training focused on 3-option quick offense, block-defense channeling, clutch serving, and continuous 6v6 transition waves.",
        "blocks": [
            make_block(1, "ex-warmup-partner-pepper", 10, "Progress quickly into controlled downball pepper."),
            make_block(2, "ex-serve-pressure-clutch", 10, "24–24 clutch serving into called seams (Zone 5/6 & short Zone 2)."),
            make_block(3, "ex-set-decision-making", 15, "Setter reads opposing MB and isolates 1-on-1 attackers."),
            make_block(4, "ex-spike-quick-middle-combo", 20, "Live serve-receive into 1-tempo middle + fast pins."),
            make_block(5, "ex-block-channel-defense", 15, "Double block seals line; perimeter defense funnels cross-court."),
            make_block(6, "ex-game-transition-6v6-offense-defense", 25, "High-tempo 6v6 transition waves; +2 pts for middle/pipe kills."),
            make_block(7, "ex-cooldown-stretch-debrief", 10, "Mobility cooldown + coach handoff notes for next week."),
        ],
    },
]

# Verify template durations sum strictly to 105 minutes
for tpl in TRAINING_TEMPLATES:
    total = sum(b["durationMinutes"] for b in tpl["blocks"])
    assert total == 105, f"Template {tpl['id']} sums to {total} != 105"

# Write all 4 JSON files
datasets = {
    "exercises.json": EXERCISES,
    "knowledgeArticles.json": KNOWLEDGE_ARTICLES,
    "courtScenes.json": COURT_SCENES,
    "trainingTemplates.json": TRAINING_TEMPLATES,
}

for filename, data in datasets.items():
    path = SEED_DIR / filename
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    print(f"Wrote {path} ({len(data)} records)")

print("\nPhase 0 seed generation complete and verified!")
