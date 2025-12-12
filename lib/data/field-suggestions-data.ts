import type { Suggestion } from '@/lib/types/field-suggestions';

export const BRAND_OBJECTIVES: string[] = [
  "Drive depth amongst existing prescribers",
  "Drive prescribing depth and breadth",
  "Drive prescribing breadth to new writers"
];

export const INITIAL_SUGGESTIONS: Suggestion[] = [
  {
    id: 'SUG-001',
    name: 'Speaker Program Follow-Up',
    description: 'An HCP attended a recent speaker program but has not been contacted since. This is a high-priority follow-up.',
    category: 'Physician Engagement',
    rationale: "HCPs who attended a speaker program are significantly more likely to prescribe. A timely follow-up is critical to capitalize on this engagement.",
    insight: 'Dr. Example has attended a Peer-to-Peer program in the last 4 weeks but has not received a call or email since.',
    action: 'Follow up with Dr. Example over a call. Ensure all customer interactions are appropriate and follow internal company policies.',
    channels: ['Sales Rep CRM', 'Email']
  },
  {
    id: 'SUG-002',
    name: 'Low or Declining Fulfillment Rate',
    description: "An HCP's fulfillment rate for zorafantrine is low or has significantly dropped recently.",
    category: 'Access & Reimbursement',
    rationale: "Fulfillment issues are a primary driver of patient drop-off and prescriber frustration. Proactive support can secure long-term therapy.",
    insight: 'Dr. Sample has initiated several zorafantrine prescriptions, but their fulfillment rate is declining or below the national average.',
    action: 'Schedule a call with Dr. Sample to address logistical support questions. Collaborate with reimbursement teams as needed.',
    channels: ['Sales Rep CRM', 'Hub Services']
  },
  {
    id: 'SUG-003',
    name: 'Positive Payer Coverage Change',
    description: 'An HCP has a high volume of cancelled patient therapies with a payer that recently made a positive coverage decision for zorafantrine.',
    category: 'Access & Reimbursement',
    rationale: 'Inform HCPs about positive payer changes to resolve previous access barriers and unlock new patient starts.',
    insight: 'Dr. Test has a number of previously cancelled zorafantrine therapies for patients on a major payer that now has positive coverage.',
    action: 'Schedule a call with Dr. Test to discuss the positive payer coverage change and highlight patient support programs.',
    channels: ['Sales Rep Alert', 'Phone Call']
  },
  {
    id: 'SUG-004',
    name: 'Prescribing Pace Slowdown',
    description: 'A previously consistent prescriber has slowed their rate of zorafantrine prescriptions.',
    category: 'Physician Engagement',
    rationale: 'Address potential issues that may be causing a decline in prescribing from a valuable physician.',
    insight: 'Dr. Smith, previously a continuous prescriber, has dropped to a lower prescribing segment in the last month.',
    action: 'Schedule a call to understand potential challenges Dr. Smith may be facing with initiating patients on zorafantrine.',
    channels: ['Sales Rep CRM']
  },
  {
    id: 'SUG-005',
    name: 'One-Time Writer Follow-up',
    description: 'An HCP wrote one zorafantrine script but has not prescribed it again.',
    category: 'Physician Engagement',
    rationale: 'One-time writers may have encountered initial barriers. A follow-up can convert them to repeat prescribers.',
    insight: 'Dr. Jones initiated one zorafantrine prescription over 42 days ago but has not written another script since.',
    action: "Schedule a call to understand Dr. Jones' experience with zorafantrine and any barriers to continued prescribing.",
    channels: ['Sales Rep Task', 'Phone Call']
  },
  {
    id: 'SUG-006',
    name: 'High Engagement, No Script',
    description: 'An HCP is engaging with marketing content but has not written their first zorafantrine script.',
    category: 'Physician Engagement',
    rationale: 'Capitalize on digital engagement as a strong indicator of interest to drive first-time prescription.',
    insight: 'Dr. Davis has recently opened multiple emails about zorafantrine but has not yet initiated a patient.',
    action: 'Schedule a call with Dr. Davis to discuss zorafantrine for appropriate patients.',
    channels: ['Sales Rep CRM', 'Email']
  },
  {
    id: 'SUG-007',
    name: 'High Potential, No Script',
    description: 'An HCP treats a relevant patient population but has not started writing zorafantrine.',
    category: 'Patient Support',
    rationale: 'Identify and engage physicians with high potential based on their patient demographics and treatment patterns.',
    insight: "Dr. Miller hasn't prescribed zorafantrine but treats many patients with conditions where it would be appropriate.",
    action: 'Schedule a call with Dr. Miller to understand the barriers to writing zorafantrine and share clinical data.',
    channels: ['Sales Rep CRM']
  }
];

export const FEEDBACK_INFO = `
**Feedback on Completion**
Mark a suggestion as 'Complete' when you have:
- Visited the HCP or scheduled an appointment.
- Incorporated the insight/action into your conversation.
- Followed up with internal colleagues.

**Feedback for Improvement (Dismissal Reasons)**
When dismissing a suggestion, you can choose from these options:
- **Inappropriate Action:** The action is not right for this customer at this time. (This suggestion will be deprioritized).
- **Handled by Colleague:** Another team member in the practice will handle this. (This suggestion will be deprioritized).
- **Logistical Reasons:** You do not plan to call on this HCP in the next two weeks. (This suggestion will be deprioritized).
- **HCP Not Accessible:** The HCP is permanently not accessible for interaction. (This suggestion will be permanently suppressed for you).
- **Already Completed:** You have already taken this action. (This suggestion will be suppressed for you based on the action taken).
- **Not Clear:** The suggestion is not clear. (This suggestion will be deprioritized and reviewed).
`;

export const REPORTING_INFO = `
The system offers robust reporting capabilities to measure the effectiveness of the suggestion engine. Available metrics include:
- **Acceptance Rate:** The percentage of suggestions marked as "Useful and will act on it".
- **Feedback Distribution:** A breakdown of all feedback received across different categories ("Useful", "Not useful", etc.).
- **Impact on Prescribing Behavior:** Analysis correlating suggestion acceptance with changes in zorafantrine prescription volume (this is an advanced report).
- **Suggestion Performance by Category:** Comparing the effectiveness of suggestions across different categories like 'Patient Support' vs. 'Physician Engagement'.
`;

export const PERFORMANCE_DATA = `
### Field Feedback & Performance Data for zorafantrine Triggers ###

This data summarizes the performance, feedback, and trends for the currently deployed triggers.

**Trigger Performance Summary**

**Engagement & Interaction Data**
| Trigger Name                       | Total Fired | Completed | Dismissed | Not Engaged | Unique HCPs | HCPs Called | HCPs Emailed |
|------------------------------------|-------------|-----------|-----------|-------------|-------------|-------------|--------------|
| High Engagement, No Script         | 2,559       | 27%       | 11%       | 62%         | 940         | 25%         | 7%           |
| High Potential, No Script          | 1,884       | 21%       | 14%       | 65%         | 492         | 16%         | 5%           |
| Speaker Program Follow-Up          | 501         | 48%       | 5%        | 47%         | 380         | 22%         | 2%           |
| One-Time Writer Follow-up          | 8,980       | 39%       | 9%        | 52%         | 2,429       | 27%         | 4%           |
| Low or Declining Fulfillment Rate  | 7,396       | 52%       | 5%        | 43%         | 2,464       | 35%         | 3%           |
| Positive Payer Coverage Change     | 1,830       | 48%       | 6%        | 46%         | 702         | 33%         | 4%           |
| Prescribing Pace Slowdown          | 4,931       | 57%       | 4%        | 39%         | 1,758       | 40%         | 4%           |

**Dismissal Reason Breakdown (Percentages represent the proportion of dismissals for that specific trigger)**
| Trigger Name                       | Inappropriate Action | Co-located HCP | Logistical Reasons | HCP temp not accessible | HCP perm not accessible | Already completed | Not clear | Moved out of territory |
|------------------------------------|----------------------|----------------|--------------------|-------------------------|-------------------------|-------------------|-----------|------------------------|
| High Engagement, No Script         | 10%                  | 12%            | 22%                | 34%                     | 12%                     | 3%                | 0%        | 8%                     |
| High Potential, No Script          | 29%                  | 4%             | 24%                | 21%                     | 8%                      | 2%                | 2%        | 10%                    |
| Speaker Program Follow-Up          | 4%                   | 9%             | 13%                | 30%                     | 9%                      | 4%                | 0%        | 30%                    |
| One-Time Writer Follow-up          | 19%                  | 6%             | 19%                | 27%                     | 13%                     | 6%                | 0%        | 11%                    |
| Low or Declining Fulfillment Rate  | 8%                   | 2%             | 13%                | 34%                     | 10%                     | 16%               | 0%        | 17%                    |
| Positive Payer Coverage Change     | 12%                  | 0%             | 9%                 | 29%                     | 14%                     | 17%               | 2%        | 18%                    |
| Prescribing Pace Slowdown          | 6%                   | 2%             | 18%                | 37%                     | 9%                      | 17%               | 0%        | 11%                    |

---
`;