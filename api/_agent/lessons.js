// Course map and the sample lessons for the preview. Figures are for 2027.
export const COURSE = [
  { topic: '1. FEHB (health insurance)', modules: ['1.1 How FEHB works', '1.2 Cost and premiums', '1.3 Enrolling and changing plans', '1.4 Keeping FEHB in retirement', '1.5 FEHB and Medicare', '1.6 Leaving federal service'] },
  { topic: '2. FEGLI (life insurance)', modules: ['2.1 Basic insurance', '2.2 Optional insurance', '2.3 Enrolling, changing and cancelling', '2.4 FEGLI in retirement', '2.5 Claims and special cases'] },
  { topic: '3. FSAFEDS (flexible spending accounts)', modules: ['3.1 The three accounts', '3.2 Enrolling and using the money', '3.3 Use it or lose it', '3.4 Tax and coordination'] },
  { topic: '4. TSP (Thrift Savings Plan)', modules: ['4.1 How the TSP works', '4.2 Contributions and limits', '4.3 The funds', '4.4 Loans and in-service withdrawals', '4.5 Taking money out after separation', '4.6 Rollovers out and agent compliance'] },
  { topic: '5. Retirement (FERS and CSRS)', modules: ['5.1 The retirement systems', '5.2 When a client can retire', '5.3 Computing the annuity', '5.4 The FERS supplement', '5.5 Survivor benefits', '5.6 After retirement', '5.7 The retirement process', '5.8 Putting it together: the client review'] },
];

export const LESSONS = {
  '1.4.1': {
    module: '1.4 Keeping FEHB in retirement',
    title: 'The five-year rule',
    minutes: 10,
    html: `
<p class="lead">A client keeps FEHB into retirement only if they were covered for the five years right before retirement, or for every year since their first chance to enroll if that is shorter.</p>
<h3>What the rule says</h3>
<p>Coverage must be continuous. Any FEHB plan counts, and switching plans or enrollment types does not break the five years. Coverage as a family member under a spouse's FEHB enrollment also counts.</p>
<h3>The retirement must also qualify</h3>
<ul>
<li>An immediate annuity keeps FEHB.</li>
<li>MRA+10 keeps FEHB, including when the client postpones the annuity to reduce the age penalty. Coverage starts again when the annuity starts.</li>
<li>A deferred retirement, where the client leaves service and claims a benefit later, does not keep FEHB.</li>
</ul>
<h3>What to check with the client</h3>
<ol>
<li>Ask for their SF-50s and recent LES to confirm when FEHB started.</li>
<li>Count back five years from the planned retirement date.</li>
<li>If there is a gap, plan the retirement date so the five years are complete.</li>
</ol>
<p class="note">Waivers of the rule exist but OPM grants them only in narrow cases. Never plan around getting one.</p>`,
  },
  '4.2.1': {
    module: '4.2 Contributions and limits',
    title: '2027 contribution limits',
    minutes: 10,
    html: `
<p class="lead">In 2027 an employee can put up to $25,500 into the TSP, plus a catch-up of $8,500 at age 50 or older, or $11,750 in the years they turn 60 to 63.</p>
<h3>The 2027 figures</h3>
<table>
<tr><th>Limit</th><th>2027</th><th>2026</th></tr>
<tr><td>Elective deferral (traditional and Roth combined)</td><td>$25,500</td><td>$24,500</td></tr>
<tr><td>Catch-up, age 50 and older</td><td>$8,500</td><td>$8,000</td></tr>
<tr><td>Catch-up, ages 60 to 63</td><td>$11,750</td><td>$11,250</td></tr>
</table>
<h3>Roth catch-up for higher earners</h3>
<p>Under SECURE 2.0, catch-up money must go in as Roth when the employee's prior-year FICA wages pass the IRS threshold ($150,000 for 2026, indexed each year). From 2027, payroll uses Box 3 of the prior year's W-2 to apply the test.</p>
<h3>Why the spread across the year matters</h3>
<p>The FERS match is paid each pay period. A client who reaches the limit early stops contributing and loses the match for the rest of the year. Divide the yearly amount by the number of pay periods left.</p>
<p class="note">These figures change every year. Check the IRS announcement each November.</p>`,
  },
  '5.4.3': {
    module: '5.4 The FERS supplement',
    title: 'The earnings test',
    minutes: 10,
    html: `
<p class="lead">In 2027 the FERS supplement drops by $1 for every $2 a retiree earns from work above $25,560.</p>
<h3>Who it applies to</h3>
<p>The supplement is paid to FERS retirees who take an immediate retirement before age 62. It is not paid with an MRA+10 retirement. It stops at 62.</p>
<h3>How the test works</h3>
<ul>
<li>Only earned income counts: wages and self-employment. The annuity, TSP withdrawals and investment income do not.</li>
<li>The threshold is the Social Security earnings test amount for people under full retirement age: $25,560 in 2027.</li>
<li>OPM applies the reduction after it sees the earnings, so it can come later as an adjustment.</li>
</ul>
<h3>Worked example</h3>
<p>A retiree earns $35,560 in 2027. That is $10,000 over the threshold, so the supplement falls by $5,000 for the year.</p>
<p class="note">Special-provision retirees (law enforcement, firefighters, air traffic controllers) are not subject to the test before their MRA.</p>`,
  },
};
