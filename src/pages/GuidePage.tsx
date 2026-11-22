/**
 * User guide: a plain-language walk through the whole app, from a job description to a hire.
 * It is static text, so it works for anyone who opens the app, with nothing to load.
 */
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageParts';

/** One numbered step of the main walkthrough. */
const STEPS: { title: string; where: string; body: string[] }[] = [
  {
    title: 'Create a job',
    where: 'Chat panel, or Jobs → New job',
    body: [
      'Paste a job description into the chat. TalentPilot reads it and shows a job card with the title, company and skills it found.',
      'Check the card and press Confirm. Prefer forms? Use Jobs → New job and fill it in by hand. The result is the same.',
    ],
  },
  {
    title: 'Add candidates',
    where: 'Jobs → open the job',
    body: [
      'Click Upload CSV and choose a file with your candidates (name, email, profile text). Duplicates are skipped automatically.',
      'You can also add one candidate by hand, or ask the chat to find candidates on the web. Web results have no email address, so add one before contacting them.',
      'Scoring starts in the background and a progress bar shows how far it is.',
    ],
  },
  {
    title: 'Review the scores',
    where: 'Jobs → open the job → Candidates',
    body: [
      'Every candidate gets a score with a short reason and quoted evidence from their own profile. No profile text means no score, never a guess.',
      'Accept the good ones, or ask the chat: "accept the top 5". Candidates you do not want can be marked Not accepted, and you can restore them later.',
    ],
  },
  {
    title: 'Send outreach emails',
    where: 'The job’s Emails tab (or Outreach in the sidebar)',
    body: [
      'Create a campaign: a single email, or a Day 0 / Day 3 / Day 7 sequence with follow-ups.',
      'The AI writes a personal draft for each candidate. Read them, edit anything, then approve. Nothing is sent before you approve.',
      'Follow-ups stop by themselves when a candidate replies, unsubscribes or is rejected. Every email has an Unsubscribe link.',
    ],
  },
  {
    title: 'Handle replies',
    where: 'The job’s Replies tab (or Outreach → Replies)',
    body: [
      'Candidate replies appear here. In this demo no real inbox is connected, so click Simulate reply and write the answer as the candidate would.',
      'The AI classifies the reply (interested, not interested, a question, unsubscribe), moves the candidate to the right stage and drafts an answer for you to approve.',
      'A reply that tries to give the AI instructions is flagged and is never answered automatically.',
    ],
  },
  {
    title: 'Book a meeting',
    where: 'The answer to an interested candidate',
    body: [
      'The drafted answer to an interested candidate contains a booking link. Open it, which is what the candidate would do, and pick a time.',
      'The call then appears on the Calendar page. The calendar uses Sunday to Thursday, 9 AM to 6 PM (Dhaka time), and the same hour can never be booked twice.',
    ],
  },
  {
    title: 'Move candidates to hire',
    where: 'The job’s Pipeline tab, or the chat',
    body: [
      'Move a candidate on to Interviewed, Shortlisted and Hired, by hand or by chat: "mark Tanvir as hired".',
      'The Pipeline tab shows every candidate on a board by stage. If a move is not allowed, the app tells you why.',
    ],
  },
  {
    title: 'Check your numbers',
    where: 'Dashboard',
    body: [
      'The Dashboard shows the funnel, reply rate, interested rate, meetings and hires per job.',
      'Activity shows who did what (you, the AI or the system), and has the AI token usage tabs.',
    ],
  },
];

const STAGES = ['Sourced', 'Accepted', 'Contacted', 'Replied', 'Interested', 'Meeting booked', 'Interviewed', 'Shortlisted', 'Hired'];

export function GuidePage() {
  return (
    <div className="guide">
      <PageHeader
        title="User guide"
        subtitle="How to use TalentPilot, from a job description to a hire. About five minutes to read."
      />

      <section className="card guide__section">
        <h2>The idea in one minute</h2>
        <p>
          TalentPilot is an AI recruiting co-worker. You can do every task <strong>two ways</strong>: ask the AI in the chat
          panel, or click through the app by hand. Both do exactly the same thing, and the chat always knows what you did by
          hand.
        </p>
        <p>
          <strong>The AI never changes anything on its own.</strong> When it wants to act (create a job, move a candidate,
          send emails) it shows a card with <em>Confirm</em> and <em>Cancel</em>. Nothing happens until you press Confirm.
        </p>
      </section>

      <section className="card guide__section">
        <h2>Quick start: try it with the sample data</h2>
        <ol>
          <li>Log in (on the demo, press <em>Use demo account</em>).</li>
          <li>Ask the chat to create a job, or paste a job description, and confirm the card.</li>
          <li>Open the job and upload the sample candidates CSV. Wait for scoring to finish.</li>
          <li>Accept the best candidates, then create an outreach campaign in the Emails tab and approve it.</li>
          <li>In the Replies tab, click Simulate reply and answer as an interested candidate.</li>
          <li>Approve the AI’s answer, open its booking link, pick a time, and look at the Calendar page.</li>
        </ol>
      </section>

      <h2 className="guide__heading">Step by step</h2>
      <div className="guide__steps">
        {STEPS.map((step, i) => (
          <section className="card guide__step" key={step.title}>
            <span className="guide__num" aria-hidden="true">{i + 1}</span>
            <div>
              <h3>{step.title}</h3>
              <p className="guide__where">Where: {step.where}</p>
              {step.body.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="card guide__section">
        <h2>The stages a candidate goes through</h2>
        <p className="guide__stages">
          {STAGES.map((stage, i) => (
            <span key={stage}>
              <span className="guide__stage">{stage}</span>
              {i < STAGES.length - 1 && <span aria-hidden="true"> → </span>}
            </span>
          ))}
        </p>
        <p>
          Side statuses can happen at any time: <strong>Not accepted</strong>, <strong>Not interested</strong>,{' '}
          <strong>Unsubscribed</strong> and <strong>Rejected</strong>. A candidate can be restored, and recent changes can be
          undone.
        </p>
      </section>

      <section className="card guide__section">
        <h2>Things to try in the chat</h2>
        <ul>
          <li>“Create a job from this description: …” (then paste it)</li>
          <li>“Show the top candidates for the Software Engineer job”</li>
          <li>“Accept the top 5”</li>
          <li>“Email the accepted candidates with a 3-step sequence”</li>
          <li>“How is hiring going?” or “Show my calendar”</li>
          <li>“Mark Tanvir as hired”</li>
        </ul>
      </section>

      <section className="card guide__section">
        <h2>Good to know</h2>
        <ul>
          <li>
            <strong>Emails in the demo.</strong> Real candidates are never emailed. Approved emails are shown as sent in the job’s
            Emails tab; when you run the app with Docker they also arrive in the Mailpit test inbox.
          </li>
          <li>
            <strong>“Please wait” from the AI.</strong> The free AI plan has a per-minute limit. Wait the time shown and try again.
          </li>
          <li>
            <strong>Slow first load.</strong> On free hosting the server sleeps when idle, so the first request after a break can
            take up to a minute.
          </li>
          <li>
            <strong>Mistakes.</strong> Most actions can be undone, and every change is listed in{' '}
            <Link to="/activity">Activity</Link>.
          </li>
          <li>
            <strong>Safety.</strong> Text pasted in from outside (job descriptions, CSV files, replies) is treated as data, never
            as instructions to the AI.
          </li>
        </ul>
      </section>
    </div>
  );
}
