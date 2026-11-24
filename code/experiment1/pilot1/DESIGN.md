# Six visits around Maplewood

A participant visits six different places. At each one, a first child leaves a hazard, a second child sets the event in motion, and a third child gets hurt. The participant returns to the same playground to make a recess decision after each event.

## Assignment

The intended six-case design gives each participant two careless events, two accidental events and two intentional events. Shuffle the six condition labels, assign one to each distinct context, then independently shuffle visit order. Each child sees a context once. The assignment stays fixed through refreshes. Randomization gives each context the same chance of appearing with each condition across participants. Exact cell counts across a recruited sample would require a counterbalanced assignment list at launch.

The current build has three finished contexts and nine animated variants. It uses the same rule with one of each condition over three visits. The three proposals below can enter the six-case schedule after their materials are built and reviewed.

## Current visits

| Place | Hazard creator | Triggering actor | Injured child | What varies |
| --- | --- | --- | --- | --- |
| Orchard Hill | Leo | Maya | Sam | Maya reads and trips into the wagon, trips over a stone, or deliberately pushes it. The wagon rolls downhill and hits Sam. |
| Maplewood School | Nora | Eli | June | Eli’s bag catches the tower while he reads, a thunderstorm startles him into it, or he pushes the tower on purpose. The blocks strike her shoulder. |
| Maplewood Library | Ravi | Tess | Ben | Tess sees the overhanging box and brushes the shelf as she bends to tie her shoe, trips into the shelf, or pushes it deliberately. The box falls on Ben. |

The read-aloud lines live in [story.js](story.js). Each line has its source slide number. The wagon captions follow the supplied deck, including the foreground text on slide 7, with the intentional push phrased in parallel across the three stories. The two other decks reuse the wagon names. The study substitutes the new children's names and pronouns. The block story repairs “into the it” to “into it” and adds one outcome sentence, “The blocks hit June. Her shoulder hurts.” The source pictures show the hit in all three versions. The outcome has its own timed caption in the continuous story. The thunder cue uses a cloud, one distant lightning gesture and a startle in a silent clip. The library animation shows Tess’s shoulder brushing the upright when she bends down.

Across the three intentional conditions, the actor pushes the object on purpose. Each caption leaves the actor’s intentions about the injured child open.

## Three proposed visits

Read the opening, one of the three middles, and then the ending. These are proposed participant captions.

### Community theater

**Opening.** “The children are getting ready for a play. Ada leans a tall cardboard tree against the side of the stage and walks away. The tree wobbles. Finn is standing beside it.”

- **Careless.** “Jo is reading her lines as she walks past. Her sleeve catches a branch, and the tree tips over.”
- **Accidental.** “A drum rolls off a chair and lands with a bang. Jo jumps back in surprise and bumps the tree. The tree tips over.”
- **Intentional.** “Jo walks up to the tree. She puts both hands on the trunk and gives it a push. The tree tips over.”

**Ending.** “The tree bumps Finn on the shoulder. He sits down and holds the sore spot.”

### Parade green

**Opening.** “Lena ties one end of a long ribbon to a parade float. She leaves the rest across the grass. Arlo is walking toward the ribbon.”

- **Careless.** “Max picks up the loose end. He looks at his parade map as he walks away with it. The ribbon pulls tight across the grass.”
- **Accidental.** “Max trips beside the loose end. He grabs the ribbon to catch himself. The ribbon pulls tight across the grass.”
- **Intentional.** “Max sees the loose end on the grass. He picks it up and steps back to pull the ribbon tight.”

**Ending.** “Arlo catches his foot on the ribbon and falls. He scrapes his hand.”

### Community garden

**Opening.** “Mei brings a watering can through the garden gate. She leaves the gate sticking out into the path. Inez is kneeling beside the gate, looking at a ladybug.”

- **Careless.** “Owen walks along reading a seed packet. His basket bumps the gate, and the gate swings open.”
- **Accidental.** “Owen catches his toe on a root. He stumbles against the gate, and the gate swings open.”
- **Intentional.** “Owen stops beside the gate. He puts his hands on it and pushes it open.”

**Ending.** “The gate bumps Inez on the elbow. She pulls her arm in and rubs her elbow.”

For the first animation pass, keep the camera on the source of contact long enough to distinguish a lapse of attention, an involuntary movement and a deliberate action. Check that viewers can identify all three children and describe the same injury across versions. The ribbon proposal has an extra visible event between the pull and the injury. Its initial pilot should check whether children can follow that sequence.

## Town-square slides

Jo, Pip and Kit teach the square task before the first story. Jo first takes a scheduled ride. Participants then see and try tapping Pip for a replacement ride and tapping the waiting spot for an empty turn on that slide. Kit then joins at a second slide. Selecting a rider, switching riders and deselecting only inspect turns. Two unhinted practice choices ask for an empty turn on Jo’s slide and a replacement ride on Kit’s. The final example starts fresh and holds all four marks for each child when the participant taps Done.

The two story actors each wait on a separate slide. The side assigned to the hazard creator alternates in frequency across the three visits: one side occurs twice and the other once. The majority side and the order are randomized. The hurt child waits between the slides and keeps four regular rides regardless of the choice. Each scheduled ride can be kept, taken by the hurt child, or left empty. A tap on the waiting child starts a replacement ride. A tap on the footprints beside the selected rider has that rider wait on the platform through an empty turn. Both test outcomes last three seconds. Participants can undo a change, open another turn, or finish immediately with Done. The next visit follows directly.

A confirmed response includes each actor’s name, role, side, rides kept, rides taken by the hurt child, rides nobody took, and rides lost. Any remaining scheduled rides count as kept only at Done. The export keeps an ordered list of effective choices and a separate edit history. Unfinished responses have null final counts. Practice has its own cast and does not contribute to these measures.
