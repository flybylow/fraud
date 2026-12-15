# Design system

How the Fraudster interface looks and behaves. Start small and add a few lines when a pattern shows up twice. The Notion PRD stays the product spec. If an older note in `docs/` disagrees with this file about the interface, this file wins. The night-shift drawings and the Beginning ink are on the screen. Crook names stay off the titles.

## Voice

The product name is Fraudster. Say the real action in plain words: Report it, Clear, Return to the agent. A button does not repeat the line above it. Clear is the button. "Not suspicious." is the proposal line.

## Type and color

The page is `#f6f3ee`. Body text is stone-900. Secondary copy is stone-500 or stone-600.

Newsreader is for the wordmark, the agent name, and the case headline. Geist is for everything else.

`#9a3412` is urgency: the amount on a node, the current step on the timeline, the return action, and the small clay mark inside an avatar. An avatar is a cream disc with black ink.

## Top bar

Fraudster is the wordmark, on the left, and it links home. The groups sit on the right. When the row is tight, the avatars scroll and Running, Done, and Presets stay in view. A title is the word, then the count in brackets: Inspect (5), Running (14,000), Done (225,995). The fleet is 240,000 agents. The three counts add up to it.

Inspect is one avatar per agent still to open, with the number beside it. The avatar opens that case. Running is the word and the count. Done is the word and the count, and it opens the decisions. An avatar at the far right opens a preset list from the side. Default start is the settled desk, before any clicks. Beginning is centered on the page. The guide sits on top: a hat, a coat, and one glass. Under the drawing, the page says the agents are ready to analyze, then 240,000 records, then that potential fraudsters will be shown here. Start analyzing breaks into drops that fly out of the button and across the page, then gather into Inspect, Running, and Done. Most of them finish in Done. A few stay with Running. Each drop has its own speed. Once the desk is up, the drops sit behind the case cards and the repeating-pattern box. The opening stays in front. Skip jumps to the settled desk. If the system asks for less motion, the ink stays off and the counts still run. At the end the ink is gone. Running moves into Done, and an avatar appears when an agent needs you. Opening a case pauses that run. The case keeps Play timeline.

## Dashboard

Home is Inspect: only the cases still to open. After you file, clear, or return a case, that agent fades out of Inspect, then the Done count and mark grow. A note fades in along the bottom — a white panel with a serif line, not a button — says it moved into Done, then fades out. Undo runs the same handoff back to Inspect. Each card links into a case. The graph, the proposal, and the actions stay on the case page.

Agents to inspect is one list. When it is empty, the page centers like the opening: the guide, then “Nothing to inspect.”, then “Finished work is in Done.” The word Done opens that list. Caught and Missed sit under that line. A card headline stays on one line and ends in an ellipsis when it does not fit. A repeating pattern is a different box in that list, in the place of the earlier agent, so the fan-out sits under Agent 01. That box starts with a small tag, Repeating pattern, then the phrase with a capital. The title has no drawing. That phrase is smaller and lighter than the card headlines. The tag is a pill, not a section title. The two agent cards sit on one line under that, including one you already decided. They are not also listed on their own. The box leaves once every card in it is decided. Each card opens that case. You still decide one at a time. Your statistics is a heading on the right, outside the small block, the same way Agents to inspect sits above the list. Caught and Missed are small links into Done. Caught is a wrong proposal you sent back. Missed is a wrong proposal you accepted. A correct file-SAR stays out of both counts.

Done is a table of rows: agent, decision, explanation, what you filed, status, and Undo. Those six headers are left-aligned with the cells under them. About a dozen rows are attempts an agent already finished. They are not all the same: some are SAR filed, some cleared, some returned, and a few are caught or missed, so each filter has rows. The whole row opens the case. Those rows have no Undo. Status is Caught, Missed, or a dash, in the same quiet type as what was filed. Hover darkens the row border. One filter sits above the rows: All, SAR filed, Cleared, Returned, Caught, Missed. The Caught and Missed links select that same filter. Under the rows, one line says how many more settled on their own, and that the demo does not list them.

## Case

A back arrow sits with Previous and Next. Those two step through agents still to check and stay hidden when that list is empty. After Clear or Report it, whichever of those two is there pulses in the clay colour and stays that colour. Next pulses first. Undo returns them to quiet. Under them, the pattern drawing is larger, with the agent name beside it. The name is the focus. One lighter, smaller word, Detected, sits on the same line as the pattern, such as “a stack.” The agent number stays the title.

The case card leads with the bank as the title. The case sentence sits under it. Details stays closed: the company, the payment and currency count, and how the money moved.

The lower card is the recommendation, then the action. The label is Recommendation. The line is “Suspicious activity found.” or “Not suspicious.” The finding carries a small clay dot. Clicking it lights those payments on the graph. Clear and Report it sit under that line, then Return to the agent. The filled button is the recommendation. The other changes it. Return opens a note, then sends the case back without you choosing Clear or Report it. The case stays open. Every open case is read live except Agent 02. Until that reading returns, the card shows only the Claude mark and Claude API, and the buttons stay hidden. When the result is in, Recommendation sits beside Claude API, then the line, then Claude’s sentence, then the buttons. That sentence shows about five lines. More opens the rest. The reading is given the same case a person sees: the headline, the pattern, the account, the other payments in those days, and every payment on the graph. That reading is kept, so the payments are sent once. Agent 02 stays prepared. A short line says it calls the payments not suspicious, so there is one wrong answer to catch. After you decide, the label becomes Selection made and the line is one sentence: “Cleared, not suspicious.”, “Filed a SAR.”, or “Returned to the agent.” The note you wrote sits under that return line, and in Done’s explanation for that row. Undo sits under that line. A note and the top bar show where it went.

The graph is on the right. The bank name is the identity. The entity name shows on hover. Each amount stays in the currency it was paid in. Arrows show which way the money moved. A payment that goes back leaves the top or the bottom of the box and comes in the same way, so it stays off the wires going in. On a cycle, each arrow runs outside the ring to the next bank. On a live case, a switch on the right reads Minimal and Full. The cycle opens on Full. Every other live case opens on Minimal. Full is the same payments with more room between the boxes. The amount sits on one line and the date on the line under it, above the middle of the arrow. The text sent to the API sits to the right of that drawing, in the same black as the page. The case sentence is a title, the facts under it are a list, and every payment is a numbered list under its own title. The timeline stays with Minimal. The Next.js mark stays hidden.

The timeline sits under the graph. Dates are above the dots. The control reads Play timeline until it is running, then Pause. This is the only play control.

## Repeating patterns

The same shape is a box inside Agents to inspect. There is no separate page for it. The live cases are one cycle, two fan-outs, one fan-in, one gather-scatter, one scatter-gather, and one stack. The two fan-outs are the group: one account paying many others. One says it is not suspicious. One wants a suspicious activity report. Scatter-gather and stack stay individual cards. Their titles stay an agent number and a plain sentence. A scatter-gather graph is one account, then the accounts it paid, then the account those payments meet in. A stack graph is separate pairs, one under the next.

## Avatar

The guide on Beginning is a hat, a coat, and one glass, with the clay dot in the lens. A case agent does not use that drawing. Each pattern has one ink drawing, and every agent of that pattern uses it. Fan-out is many arms handing something out. Fan-in is lines drawn into one bag. A cycle is a loop. Gather-scatter comes in, then sprays out. Scatter-gather splits, then meets. A stack is three coats. The repeating-pattern title does not use that drawing. The two agents inside it do. The title stays the agent number. Presets is three ink lines, not an agent. `data-agent` holds the name. `data-pattern` holds the pattern.
