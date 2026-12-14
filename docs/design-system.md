# Design system

How the Fraudster interface looks and behaves. Start small and add a few lines when a pattern shows up twice. The Notion PRD stays the product spec. If an older note in `docs/` disagrees with this file about the interface, this file wins.

## Voice

The product name is Fraudster. Say the real action in plain words: File a SAR, Clear, Return to the agent. A button does not repeat the line above it. Clear is the button. "Not suspicious." is the proposal line.

## Type and color

The page is `#f6f3ee`. Body text is stone-900. Secondary copy is stone-500 or stone-600.

Newsreader is for the wordmark, the agent name, and the case headline. Geist is for everything else.

`#9a3412` is urgency: the amount on a node, the current step on the timeline, and the return action. Running tiles are stone-500. The Done mark is stone-300. The avatar circle is stone-800.

## Top bar

Fraudster is the wordmark, on the left, and it links home. The groups sit on the right. Conductor comes first. Then a title is the word, then the count in brackets: Inspect (5), Running (6), Done (89).

Conductor opens the groups. Under the word it says Same shape. It is not a bucket of the fleet. Inspect is one avatar per agent still to open, with the number beside it. The avatar opens that case. Running is one dark tile per agent still running. Done is one light tile and the count, and it opens the decisions. There is no field of decided marks, and the word is Done. An avatar at the far right opens a preset list from the side. Default start clears every decision and reloads the beginning.

## Dashboard

Home is Inspect: only the cases still to open. After you file, clear, or return a case, that agent fades out of Inspect, then the Done count and mark grow. A note fades in along the bottom — a white panel with a serif line, not a button — says it moved into Done, then fades out. Undo runs the same handoff back to Inspect. Each card links into a case. The graph, the proposal, and the actions stay on the case page.

The page has two columns. Agents to check is the queue on the left. On the right, Same shape sits above You. Same shape says what the grouped agents saw, in plain words, and what each one proposed. It opens Conductor. You is about the person deciding. Caught and Missed are links into Done. Caught is a wrong proposal you sent back. Missed is a wrong proposal you accepted. A correct file-SAR stays out of both counts.

Done is a table of rows: agent, decision, explanation, what you filed, status, and Undo. Status is Caught, Missed, or a dash. One filter sits above the rows: All, SAR filed, Cleared, Returned, Caught, Missed. The Caught and Missed links select that same filter. The rest of that bucket is one line: how many settled on their own.

## Case

A back arrow, then the same avatar, then the agent name as the title. Previous and Next sit on the right of that row and step through agents still to check. They stay hidden when that list is empty. The two cards sit below.

The first card is The case: the headline, then the account. That is the company name, the bank, how the money moved, and how many other payments were left off the graph. Details stays collapsed. The payment and currency count sits inside Details, because the headline already says what happened. The second card is Proposal until you act, then Decision. The line is "Suspicious activity report." or "Not suspicious." Clicking it lights those payments on the graph. Clear and File a SAR sit side by side. The filled one is the proposal. The other changes it. Return to the agent is a link under them, not a third button. It opens a note, then sends the case back without you choosing Clear or File a SAR. The case stays open. A note and the top bar show where it went. Undo takes the decision back and the card is a proposal again.

The graph is on the right. The bank name is the identity. The entity name shows on hover. Each amount stays in the currency it was paid in. Arrows show which way the money moved. A payment that goes back leaves the top or the bottom of the box and comes in the same way, so it stays off the wires going in.

The timeline sits under the graph. Dates are above the dots. The control reads Play timeline until it is running, then Pause. This is the only play control.

## Conductor

A group is two cases of the same shape. The page titles the group by what the agents saw, not by the pattern name. It says what each agent proposed, and which of them still need you. Each row opens that case. There is no Clear, File a SAR, or Return here. You decide on the case.

The live cases are one cycle, two fan-outs, one fan-in, and one gather-scatter. The two fan-outs are the group. One says it is not suspicious. One wants a suspicious activity report.

## Avatar

Every agent uses the same generic person mark: a Lucide UserRound in a stone-800 circle. No drawn faces. `data-agent` holds the name for a later portrait.

## Agreed, not built

A fleet-wide play control waits until a demo needs it. It does not sit next to Play timeline.
