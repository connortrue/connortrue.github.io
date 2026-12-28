# The pal creator: what we built and how it works

27 December 2026 · Version 1.0

Copyright 2026 Connor True. All rights reserved.
You may quote or cite this paper with credit to Connor True. Do not copy the text whole.

Status: open working paper. The pal maker sits on a private preview for now. Nothing here is a public release.

## 1. What a pal is

A pal is a small character a person makes. A person can start from a typed idea or from their own drawing. The pal can walk out of the maker and into our games. We have built the parts to do that on a private preview. We have not shipped the maker to the public.

A pal is built from parts: body, ears, eyes, mouth, feet, tail and a marking. It also has a small colour palette. The text path picks parts and colours from the words a person types. The drawing path reads a picture the person brought.

## 2. How it works, step by step

### Step 1. Start with a word or a drawing.

**Text path:** The person types an idea, such as a colour and a kind of animal. The words pick matching parts. A hash of the whole idea picks the rest. The same idea always makes the same pal. Every typed idea gives a valid pal. The part sheet has 39 drawn variants across the seven slots.

**Drawing path:** The drawing door takes a picture (PNG, JPG, WebP, GIF or a photo). Before any model is made:
- The person ticks two boxes: they drew the picture and own it, and they have read the terms.
- A character check runs. An image check compares the picture with a small reference set. A person must look at every picture that is not auto-refused and say allow or refuse before anything else runs. A refusal stops the flow. A refused person can appeal once, and a person reviews the appeal. Three refusals on one account pause new uploads.
- A part check runs. It counts how many parts of the picture took on the first pass. For each part that did not take, the page gives one plain line that names the part and an easier way to draw it. The person can keep the first model or redraw only the parts that did not take. The first model is always made from the first upload.

One picture has no depth behind it. So the door builds a flat relief: real depth on the front, and a plain closed back. It adds no back or side. A game that shows all sides asks for the next views after the first model is made.

### Step 2. Make the 2D pal and its animation.

The 2D pal uses the image permuter. The permuter slices parts from one source image. It checks each anchor against an allowed range. It rejects a part hidden under another part. It swaps and recolours parts from a palette, and it packs a labelled set with a manifest, review text and a contact sheet. The pal part sheet is in the permuter's sheet format, so the same tools check and slice it. A server that lets other software call the permuter (an MCP server) is built on a private preview. The pal maker shows the 2D pal and four short animations: idle (loops), hop, eat and sleep.

### Step 3. Bake the 2D motion onto a 3D rig.

The 2D-to-3D animation bridge reads a 2D animation and a rigged 3D model. It matches each 2D part name to a bone with the same name and writes the motion as a 3D animation clip at 30 frames a second. The same input always writes the same clip bytes. This bridge needs a rigged model that already has named bones. It does not make the mesh and it does not rig one.

### Step 4. Make the 3D pal.

The 2D-to-3D path turns flat drawings into a solid mesh. The drawing door uses the outline-relief path: the front gets real depth from the outline, and the back stays flat and closed. Methods B and C use a free hosted image-to-3D service for the shape, then colour and rig it locally.

We built and compared three ways to get from the 2D pal to a rigged 3D pal. All three are on one private preview page, side by side:
- **Method A:** a base body plus 7 drawn 2D parts, each part on its own bone. 12 bones. It took 3 laps. The sections stay clean and it reads as a mini-fig toy. Its face is crisp ink on the head.
- **Method B:** two T-pose drawings (front and left side) go to a free hosted image-to-3D service (Tencent Hunyuan3D-2mv on Hugging Face, shape only, anonymous, no account, no key). The raw output has about 415,000 to 422,000 faces. We normalise it, reduce the triangles to about 6,200, turn the arms down to a fixed pose, project the drawing colours onto the mesh and skin it to 12 bones. It took 3 generations plus a colour fix and a rig fix. It has cohesive plush depth, but the top of the head stretches with the ears in the hop clip.
- **Method C:** Method B's mesh with Method A's part boundaries. The ears are split off the head with a thin shared seam ring. The mouth and the two eyes are separate layers on their own bones. 14 bones. It is one build from Method B's third mesh, with no new generation. In the hop clip the head stays round, the ears tilt on their own bones, and the eyes and mouth can move. Method C is the current working path for now.

### Step 5. Play the clips and hand the pal off.

Each of the three 3D pals plays the four clips: idle, hop, eat and sleep. A clip check reads each clip back and exits OK on all three. Method C's face layers blink in idle, hold sleepy eyes in sleep, and open the mouth in hop and eat. A finished model is a GLB file. The drawing door writes a drop-in copy of the GLB and a small manifest with the target game, the drop path and the facing. It does not yet add a new entry to a game's character list by itself.

## 3. What is proven and what is not

**Proven, with real counts:**
- The 3D head-to-head, branch t679/pal-3d-head-to-head: 11 tests passed, 0 failed. Method C is 3,238 vertices, 6,388 triangles and 14 bones. In hop, head-only vertices move 0.000000 units off the head bone, the seam ring bends at most 0.0348 units, and the ears move 0.1373 units and stay rigid on their own bones. A rebuild writes the same bytes. Method B used 3 real hosted generations. Method A took 3 laps.
- The animation bridge, branch t675/pal-animation-bridge: 10 tests passed. Four clips (idle, hop, eat, sleep) bake and pass the clip check. A sprite-sheet source and a frame-list source write the same clip bytes.
- The part sheet, branch t674/pal-part-sheet: 39 drawn variants across seven slots.
- The pal maker front door, branch t682/pal-front-door: it reads a typed idea into a 2D pal on a private preview. The 3D request hook is built and not called yet.
- The drawing door, branch t681/drawings-to-model at dfb86a4: 16 door tests passed, 0 failed; 68 passed, 0 failed across the door suite and six related suites. The part check: a grey rat sprite sheet took 8 of 8 parts on the first pass; a simple shape grid took 6 of 6; a deliberately bad image took 3 of 4 and named the cut-off part; two merged blocks took 0 of 2. The character check answered on 3 generated proof images: an obvious copy was refused, a near miss went to a person, an original was allowed. It uses CLIP ViT-B/32 (MIT licence, about 146 MB, runs on CPU) against 12 reference images (4 protected stand-ins and 8 controls). The upload gate runs in a fixed order: consent saved, image stored, character check, part check, model request. Its proof passes 13 tests.
- The image permuter, branch t669/permuter-mcp: 41 Python tests OK and 17 web tests OK. The pal part sheet passes the permuter's gate and slice checks.

**Not proven yet:**
- Method C on a busy drawing. It has only been built from one hand-drawn amber bunny with a front and a side view.
- Method C on phones. The preview was checked in a desktop cloud browser at 1024 pixels wide. There is no phone measurement.
- Method C on other characters, other body types, or more than one view. The base mesh keeps Method B's irregular belly patch and two loose vertices. The seam ring is at the ear roots only.
- The signed-in view on the live preview. Signed-out requests return 401. A person has to sign in and press Idle, Hop, Eat and Sleep to see the three pals live.
- A full text-to-3D pal made inside the maker. The maker makes the 2D pal. The 3D side is proved on one bunny through the three methods and the animation bridge, not yet wired behind the maker's button.
- A real customer drawing through the drawing door end to end. The flow is built and tested on plain shapes. The first real test (Betsy) is ready but not run. It needs a drawing its owner owns.
- The character check on real drawings. It was proved only on 15 generated plain-shape images. The reference set has 4 protected stand-ins and 8 controls. It refused one ordinary control (a mushroom), and that false positive is kept in the record. It cannot catch characters outside its set, text, logos or brand marks, or a style match. It can also fail to mark a clear match or a near miss, so a person must look. The real check is not wired into the door yet. The door's stand-in reads only file names and never allows, so every upload stops for a person.
- The part check on real drawings. It was proved on flat, outlined art and generated shapes. Soft pencil, photos, gradients and uneven light are not reliable with the fixed colour thresholds. It cannot judge whether a part is the right shape or whether a drawing is good for 3D.
- One-view drawings with depth. A single picture gives a flat relief with a plain closed back. Extra views are asked for, not fused into the model. Busy photo backgrounds and hardware are not removed. The splicer finds connected foreground pieces, not named body parts, so a one-piece drawing becomes one part.
- Non-rigid motion. The clip bridge copies 2D offsets and one Z-axis rotation (and scale for Method C's face layers). It has no IK, physics, foot locking or blend weights. Feet can slide. A hop is the hips moving up and down. All three rigs are rigid at the shoulders, so a small shoulder crease shows in hop.

## 4. What is still weak, and the questions we most want answered

**Weak points:**
- Rigid joints. Only the ear seam shares weights (50/50 on 61 seam vertices). Shoulders have no blend weights.
- One character. Method C's numbers come from one amber bunny. The eye layers use the same drawing on both sides.
- Thin face. Method C can scale, blink and open its eyes and mouth. It has no general mouth swap, squash or shape keys.
- The door is strict about what it can promise. It makes a flat relief with a plain back, not a full round model, from one picture.
- The character check is small and not wired in. It needs a larger reference set, a person on near misses, and a decision to replace the stand-in.
- The part checker is tuned on clean, flat art.

**Questions we most want answered:**
1. Does Method C look right on a busy drawing (glasses, a shawl, a pattern) and on a phone screen?
2. For a one-view drawing, is a flat relief with a plain closed back enough, or should the maker ask for a front and a side view before it builds the 3D model?
3. What is the smallest next set of body types and parts that lets a pal made from text become a 3D pal without a person in the loop?

## 5. How to send a suggestion

Email [connor.true.94@gmail.com](mailto:connor.true.94@gmail.com). Please put "Pal" in the subject line.

What happens to a note: a person reads it. If it points to a mistake, the paper or the work is fixed. If it is a question, we may reply. We do not publish your name, your address or your note. There is no sign-up, no form, and no data collected beyond what you choose to write in your email.

## 6. About this paper

This is an open working paper. Suggestions can change it.

Want to support this work? You can send money through PayPal: [paypal.me/fredbob3](https://paypal.me/fredbob3).

---

The pal creator: what we built and how it works. Version 1.0, 27 December 2026.

Copyright 2026 Connor True. All rights reserved.
You may quote or cite this paper with credit to Connor True. Do not copy the text whole.
