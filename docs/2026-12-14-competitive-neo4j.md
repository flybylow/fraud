# Competitive read: Neo4j fraud

Noted 2026-12-14. Neo4j is the best-known graph fraud story (fraud rings, synthetic identities, the ICIJ Panama Papers work). How they frame it, and what we borrow.

Their line: fraudsters operate in rings, not in isolation; relational databases miss the connections, a graph makes them visible. Their demo shows three patterns: money looping back to its origin in time order with a cut at each hop; several customers sharing a phone, email or address; money flowing to high-risk countries. They contrast a long SQL query with a short graph query, and the emotional peak is reporters clicking through the Panama Papers and finding links they had missed. The analyst gets a list of matches; clicking one draws that single ring, coloured by risk. They quote customer numbers like twice the detection rate and a twenty percent fraud reduction.

The gap, which is our opening: every Neo4j flow is one person looking at one graph. Nothing covers supervising many agents, and nothing checks whether the human is rubber-stamping. Our arc continues past where theirs stops: launderers hide in connections, a hundred agents each surface one pattern, you triage by exception, a planted wrong answer gets caught, and the graph proves the finding. The last two steps are ours.

Borrowed, filtered to our case:
- The pattern vocabulary, mapped onto IBM's eight patterns, as the card lexicon now and the batch keys later.
- The ring as a picture: a directed loop in time order with the cut at each hop. IBM's currency switch at almost every hop is strong visual evidence.
- Shared owner instead of shared phone or email: IBM's accounts file ties several accounts to one company, the same synthetic-identity hint. Later, when entities are joined.
- List first, graph on demand. Already our pattern. Never the whole fleet as one hairball.
- One risk colour scale on cards and graphs.

Not borrowed: their customer metrics (two times detection, twenty percent) are their proof, not ours; our number is the catch rate. Their SQL-versus-graph contrast is their rhetoric; ours is the one-line finding versus the scrolling trace.

Licensing: IBM AML is CDLA-Sharing-1.0, ICIJ Offshore Leaks is ODbL / CC BY-SA, both fine for a public repo with attribution. FinCEN Files terms not yet verified; treat as unavailable until checked.

Voice, tone and labels from this live in the Notion design system, not here.
