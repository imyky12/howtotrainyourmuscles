# Train Your Muscles

A 3D gym in the browser. You walk in, tell Coach Rana what you're training, and get today's plan. Then you watch every exercise done the right way and the wrong way, with the working muscles lit up.

- 7 muscle groups: chest, back, shoulders, legs, biceps, triceps, core
- 55 exercises, 158 common mistakes, 2 to 4 plans per group that cover every part of the muscle
- The lifter walks between machines, takes the dumbbells from the rack and the bars from their rack, sits down on machines and puts things back
- Every number shown on screen (angles, distances, timings) is measured from the animated body, not typed in

## Run it

```
cp .env.example .env      # put your CEREBRAS_API_KEY (or AI_API_KEY + AI_URL + AI_MODEL for Groq) in it; OPENAI_API_KEY is optional
node server.mjs
```

Open http://localhost:8767. The page loads three.js 0.160 from jsDelivr; the people are embedded in `lifter.js`, `coach.js` and `member.js`.
Without a key (or with any plain static server, e.g. `cd site && python3 -m http.server 8767`) the site works as before, without the AI coach.

## Deploy, analytics and SEO

Live at https://trainyourmuscles.site. Hosting (Render), the domain, PostHog, Google Analytics and Search Console are set up as described in [DEPLOY.md](DEPLOY.md).

`site/build.sh` also builds the pages search engines read, from the same exercise data the 3D app uses (`seo/build.mjs`): a guide for each exercise at `/exercises/<name>`, one page per muscle group at `/muscles/<group>`, the library at `/exercises`, `sitemap.xml` and `robots.txt`. Each guide links into the 3D gym with `/?ex=<key>` (or `/?muscle=<group>`). Analytics only switch on when `POSTHOG_KEY` / `GA_ID` are set in the environment.

## The AI coach

- **Plan from a sentence:** at "What are we training today?", type or say "legs, sore knee, 30 minutes". Cerebras builds the plan from the 55 exercises (strict JSON, so only exercises the gym can show) and it opens as the "For you" tab.
- **Ask the coach at the station:** "Ask coach" in the exercise tools. "My knees hurt on this" → the matching mistake plays next to the right way, with the measured numbers, the fix, and a swap if you need one. Red flags (sharp pain, numbness, swelling) get "stop and see a physio".
- **Who does what:** a fast chat model (`gpt-oss-120b` on Groq or Cerebras, see `AI_URL`) writes everything the coach says. Visitors see only the coach's words (no model names or timings); the server log keeps the timings. OpenAI Decisions (`gpt-6-luna`, optional) makes the bounded calls: which mistake matches, red-flag probability, body area; its probabilities show as "The coach’s read". Without an OpenAI key, Cerebras makes those calls too.
- **Memory:** sessions and what you told the coach stay in the browser (localStorage); the coach greets you with them and plans around them. "Coach’s memory" shows and forgets it.
- **Code:** `server.mjs` (keys, prompts, schemas; no dependencies), `site/src/33-coach-ai.js` (UI, voice, memory).

## Check my form (camera)

At the back squat, "Check my form" watches you squat through the camera, made for a phone propped up 2–3 m away (a video file works too).

- MediaPipe Pose Landmarker (full model, loaded from jsDelivr/Google on first use) runs in the browser; the video never leaves the device.
- Stand tall for half a second to calibrate, then squat. Every rep is counted and graded out loud with the exercise's own mistakes: half squat (depth), knees caving in, hips shooting up. The lifter in the gym copies your squat live, next to the right way keeping your rhythm.
- Set it up at hip height, turned about 45°. Facing the camera, knees are judged; side-on, depth and chest. Depth is read from the picture (height over standing thigh length), the chest angle from the model's 3D points.
- End of the set: Cerebras turns the rep numbers into two spoken lines and a cue for the next set (`/api/form`), and a note goes to the coach's memory. "Show me the fix" opens your most common mistake next to the right way.
- The camera needs https (or localhost): to try it on a phone, serve the site over https.
- **Code:** `site/src/35-formcheck.js`. Test hooks: `window.__live` (feed body points without a camera).

## Change it

The code is in `site/src/*.js`. `site/build.sh` joins them, in file-name order, into `site/app.js`. Run it after every change.

| File | What it holds |
| --- | --- |
| `00-core.js`, `01-world.js` | renderer, materials, the street, the building, the room |
| `02-rig.js` | the body: IK, poses, muscle painting |
| `03`–`04` | stations and walking paths |
| `05-motion.js`, `06-bodies.js` | walking, carrying, lying, sitting, standing |
| `07`–`09` | exercise framework, measurements, getting on and off equipment |
| `10`–`19b` | the exercises, group by group |
| `20`–`21` | where every machine stands |
| `30`–`32` | story flow, camera, plan and exercise screens |
| `33`–`35` | AI coach, progress ring, Check my form (camera) |
| `40-main.js` | the loop and test helpers |

## Tests

The tests drive the page in headless Chromium through `index.html?test` (rendering only when asked). Serve `site/` on port 8767 and run them from a folder that has an `out/` directory.

- `t3.cjs`: every exercise and mistake; prints the right-way and mistake readings. `NOSHOT=1` skips screenshots, `EXS=squat,ohp` limits the list.
- `t6.cjs`: a whole plan clicked through like a user (`G=legs PLAN=1`); reports people walking through equipment and cameras inside walls.
- `t7.cjs`: the animation probe (`G=legs`): plays every exercise of a group through fetching props, walking, getting on, reps, getting off and putting things back, frame by frame, and lists any body part inside equipment, below the floor, snapping between frames, or any dumbbell/bar jumping. `probeall.sh` runs all seven groups.
- `tspots.cjs`: every walk-up and coach spot is free and reachable.
- `t1.cjs`: the story from the landing page to the first exercise.

`research/` has the coaching research behind the exercises, mistakes and plans.

People were made with MakeHuman (CC0); clothing by Elvaerwyn, Mindfront and punkduck (CC-BY 4.0).
