---
title: "👩‍⚖️ Party Dynamics II: How Do Parties Move as Election Day Approaches?"
date: 2026-12-22
draft: false
math: true
comment: true
tags: ['Political Science', 'ideal points', 'spatial models', 'dynamical systems', 'polarization']
series: ['Party Dynamics']
---

In [Part I]({{< relref "party_dynamic_1.md" >}}), we left a rather patient politician waiting for advice. Her party had just lost an election. She wanted to know whether she should move toward the middle. We gave her a reading list.

The next election is approaching. We owe her an answer.

Suppose her party is already in the middle. The latest poll puts her at 25%, behind a party on the left at 40% and another on the right at 35%. We have unusually good polling data. Every voter on the left prefers her to the party on the right, and every voter on the right prefers her to the party on the left.

She would beat either opponent in a head-to-head election. Under a two-round system she comes third, goes home, and watches the two candidates she could have beaten contest the runoff.

Which way should she move?

## Eleven voters

Let us put the hundred voters in our poll on a line. The parties stand at $-1$, $0$ and $1$. Under sincere voting, everyone picks the nearest party, so the boundaries between their constituencies lie at $-0.5$ and $0.5$.

Here is one electorate consistent with the poll.

| Voter position | Number of voters | First choice | Second choice |
|---:|---:|---|---|
| $-0.9$ | 29 | Left | Center |
| $-0.55$ | 11 | Left | Center |
| $0.1$ | 25 | Center | Right |
| $0.9$ | 35 | Right | Center |

Move our candidate a little to the left, from $0$ to $-0.2$. Her left boundary moves to $-0.6$ and her right boundary to $0.4$. Eleven voters change their minds. She now leads with 36 votes, followed by Right with 35 and Left with 29. In the runoff she picks up the remaining 29 votes on the left and wins 65 to 35.

I like this example because we can see exactly where the advice comes from. The eleven voters live just across a boundary. Move them from $-0.55$ to $-0.9$ and we get the same opening poll, the same second preferences and a thoroughly useless piece of advice.

There is another problem. The advisor working for Left can do arithmetic too. If Left moves from $-1$ to $-0.8$ on the same morning that we announce our new platform, our shared boundary ends up at $-0.5$ again. All eleven voters stay with Left. We have both revised our manifestos and the poll hasn't budged.

![Eleven voters switch from Left to Center and back. Center rises from 25 to 36 votes, then returns to 25.](/images/scientia/party-eleven.svg)

This is the part of the problem I wanted to simulate.

## Building a small country

In Part I, a party moved when one of its members left. For this experiment I will give the dots on the map a narrower meaning. Each dot represents the platform a party offers at a particular point in the campaign. The party controls that platform. Voters keep their ideal points throughout the campaign. This lets us follow a race in which every change in the political landscape begins with a decision by a party.

Give voter $i$ an ideal point $x_i$ and party $j$ a platform $z_j(t)$. In two dimensions, imagine that we have added a second disagreement, say over immigration, to our original disagreement over taxation. With Euclidean distance and immediate perception, the voter sees each party at a distance

$$
d_{ij}(t)=\lVert x_i-z_j(t)\rVert_2.
$$

Draw the perpendicular bisector between each pair of parties and keep the regions where each party is closest. We have just constructed a Voronoi diagram. Under plurality voting, counting the voters in each cell gives us the poll.

Now try to draw the equivalent picture for approval voting. A voter can approve several candidates, so their regions of support can overlap. We also owe the voter a decision rule. How close does a candidate have to be to earn approval? In the main experiment below, each voter uses their mean distance to the candidates as a threshold. A curious consequence is that a distant party can move even farther away and thereby help a *different* party earn approval. The voter's threshold has changed.

![The same voter grid under plurality and mean-distance approval. Between parties, many voters approve two platforms.](/images/scientia/party-ballots.svg)

This is why I separated the construction of a ballot from the counting of ballots in PartySim. The same list of distances can give us a first choice, a ranking or a set of approvals. The same ranking can tell us who survives successive eliminations under instant-runoff voting (IRV), or who beats whom in a series of head-to-head contests. Our opening candidate loses under IRV and wins under a rule that elects the pairwise majority winner whenever one exists. She is what social choice theorists call a *Condorcet winner*.

We can now run the same campaign in a country with one dense cluster of voters, two equal blocs, or three clusters of unequal size. Before we press the button, we still have to write the part of the program that decides where the parties go.

## Writing an equation of motion

Coming from physics, my first instinct is to look for a force. If $R_j$ is the electoral reward available to party $j$, perhaps we can let the party climb the local gradient,

$$
\dot z_j=\eta\nabla_{z_j}R_j.
$$

Try this on the hundred voters. Move our candidate from $0$ to $-0.01$. Her vote count stays at 25. Move a little farther and the derivative is still zero. Then a boundary crosses a group of eleven people and the count jumps. Award a single seat to the winner and we throw away even more information about how close the race was.

We could smooth the voting model. I wanted to keep the awkward jumps, particularly the one between finishing second and third in a runoff election. So I tried giving the parties different ways of making decisions.

**Static** gives us a reference election. Everyone stays where they started.

**Greedy** gives each advisor an extraordinarily good polling department. It can ask what would happen if the party stayed put or tried any of 32 nearby moves at two different step lengths. It knows the voters' locations and can score each proposal under the actual electoral rule. There is one catch. In every hypothetical poll, the other parties stand still. Once everyone has chosen, all parties move simultaneously. We have just seen how that can go wrong.

**Independent Proximal Policy Optimization (IPPO)** gives each party experience across many simulated campaigns. Each party learns its own policy, a function that takes observations such as relative party positions and support and produces a decision about whether to move and how far in which direction. During training, a second network estimates how much future reward the party can expect. An action that turns out better than expected becomes more likely, with limits on how much the policy changes in an update.

There are two clocks here. Within a campaign, parties take 32 successive decisions. Across training campaigns, the parties update the functions that produce those decisions. We can freeze the learned functions and still watch the parties move for 32 rounds in a fresh country. A round is a chance to revise a platform. I have no particular reason to identify it with a week on a real campaign calendar.

A compact way to write the objective for party $j$ is

$$
J_j=\mathbb E\left[\sum_{t=0}^{31}\gamma^t
\left(w_t S_{j,t+1}-c\lVert a_{j,t}\rVert_2\right)\right].
$$

Here $a_{j,t}$ is a platform adjustment, $S$ is the party's electoral payoff share, and $c$ prices the distance moved. The weights $w_t$ let us decide how much an early poll matters relative to election day. Imagine spending a round in third place to get into a better position later. An advisor paid after every poll and one paid only on election night might disagree about taking that risk.

The other parties are learning too. A maneuver that worked beautifully in the first thousand campaigns may have trained a rival to anticipate it. This makes me rather curious about what happens when we introduce our politicians to strangers.

## Two ways to change an election

First, suppose our country is considering a switch from IRV to approval voting. We have a simulator. Why can't we run a campaign, collect the voters' rankings and count approvals instead?

For one thing, a ranking alone doesn't tell us where a voter draws the approval line. In our simulated country we can recover that information from distances. The harder question is whether the same candidates would have offered us those platforms had they known all along that they could earn a vote by becoming someone's *second* choice.

Let $A$ denote IRV and $B$ approval. Train one group of parties under each rule. Give both groups the same initial platforms and voters. Then fill in four cells, recording an outcome $W$ of interest in each.

| Rule used to decide the winner | Strategies learned under IRV | Strategies learned under approval |
|---|---:|---:|
| IRV | $W_{AA}$ | $W_{AB}$ |
| Approval | $W_{BA}$ | $W_{BB}$ |

Read down the first column. The parties spent the entire campaign preparing for IRV. On election night we use their final platforms to ask who would win under either rule. Read across the bottom row. We always count approvals, but now we let the parties prepare for the election they are actually going to face.

These two steps take us from $W_{AA}$ to $W_{BB}$. We could equally well change the strategies first. The two routes can give different answers about how much credit each step deserves. Averaging the two orders gives us a mechanical effect $M$ and a contribution from party strategy $P$,

$$
M=\frac{(W_{AA}-W_{BA})+(W_{AB}-W_{BB})}{2},
$$

$$
P=\frac{(W_{AA}-W_{AB})+(W_{BA}-W_{BB})}{2}.
$$

Add them up and the two hypothetical elections cancel out, leaving $M+P=W_{AA}-W_{BB}$. Those hypothetical elections are precisely what we need to say how the difference arose.

There is a useful computational shortcut here. When voters vote sincerely and the rule doesn't otherwise enter the parties' observations or the campaign dynamics, we can score the same final voter information twice. If voters consult yesterday's polls to decide whether to desert a trailing candidate, changing the rule can change tomorrow's ballots. Then we have to go back and run the campaign again.

## Which rule brings the winner closer to the middle?

For a moment, put yourself on the electoral reform committee. Your country has two equally large blocs of voters. Their centers are six within-bloc standard deviations apart. You would like to know which rule tends to elect someone closer to the electorate's geometric median, the point that minimizes the sum of distances to all voters.

Here are the winner distances from the national single-winner experiment in PartySim. Smaller values mean a more central winner. The units are those of the normalized policy space. Each column describes a different model of how parties behave.

| Electoral rule | Static | Greedy | IPPO |
|---|---:|---:|---:|
| Plurality | 0.90 | 0.91 | 0.98 |
| Two-round | 0.75 | 0.64 | 0.87 |
| IRV | 0.75 | 0.64 | 0.76 |
| Condorcet | 0.64 | 0.37 | 0.30 |
| Approval | 0.70 | 0.67 | 0.49 |

![Approval overtakes both IRV and two-round voting when parties switch from Greedy to IPPO.](/images/scientia/party-rankings.svg)

Run your finger down the Greedy column. Both elimination systems finish slightly ahead of approval, 0.64 against 0.67. Now move one column to the right. Approval finishes ahead of both, with a distance of 0.49 against 0.76 and 0.87.

Notice how the reversal happens. From Greedy to IPPO the approval winner moves closer to the median on average, while the two-round winner moves farther away. The gap between those rules swings by $0.18+0.23=0.41$ units. We could have spent a long time refining our estimate of that first 0.03 difference and still missed the more interesting uncertainty about how parties make decisions.

This table compares complete campaigns. To attribute the gap within the IPPO column to counting and strategy separately, we would still need the two off-diagonal elections above. And the distance tells us where the *winner* ended up. Our candidate in the opening example could become the winner under a different rule without moving an inch.

## An election against strangers

I promised our politicians some new opponents. Take one party from each of several independently trained groups and put them together in a fresh election. Each party brings along its learned policy. None gets time to retrain. This experiment is called *cross-play*.

In the two-bloc country the ordering we just saw survives. The approval winner is 0.57 units from the median, compared with 0.74 for IRV and 0.76 for two-round voting. I would be much less comfortable carrying that confidence over to every electorate.

Consider a country with a single cluster of voters. This time ask how often IRV elects the candidate who could beat every rival head to head, among elections where such a candidate exists. This is the Condorcet efficiency of the rule. With parties trained together the answer is **41.7%**. Introduce them to strangers and it rises to **72.8%**.

The elimination procedure is identical. Something about the particular opponents a party grew up competing against matters a great deal here. Cross-play gives us a way to detect that dependence. Discovering exactly what the parties learned to do to one another would take a closer look at their trajectories.

There is a similar warning on the voters' side. Remember the approval threshold that moved when a distant candidate moved? Give everyone a fixed approval radius of one unit instead. In the two-bloc IPPO experiment, the winner's distance rises from 0.49 to 0.69. Some voters now find every candidate too far away to approve.

I would hesitate to tell an electoral commission that I had discovered the best voting system. Even the comparison between Greedy and IPPO changes two things at once. Greedy gets to inspect every voter and query the counting procedure. The learned parties work from more limited observations and have experience over many campaigns. We can ask which conclusions survive those choices. We still need evidence about how actual parties and voters behave to decide which choices describe a particular country.

## Back to the campaign office

Our candidate is still waiting. With the hundred voters we started with, I would show her the eleven people at $-0.55$ and ask what she thinks Left will do. If Left stays put, a small move wins her the election. If Left follows, we have spent a round moving two parties without changing a single vote. If the country adopts a Condorcet rule before the campaign begins, she has an excellent reason to reconsider the whole exercise.

There is one person I would like to hear from before we leave. Pick any one of the 29 voters at $-0.9$. When Left followed us toward the middle, that voter saw the distance to their own party shrink from $0.1$ to zero halfway through the move, then grow back to $0.1$. The poll recorded nothing.

Now let Left take one more small step toward the middle. The voter watches their party move farther away. They look at the alternatives and vote for Left again.

We have spent an entire campaign asking how far a party has to move to gain a vote. **How far can it move away from someone before it loses one?**
