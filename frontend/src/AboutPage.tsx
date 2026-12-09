import './schemalabs.css'

const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`
const ACH_DEMO = 'https://e16163.github.io/ACH-Payments/'

/** A small logo mark between sections, as Machina's manifesto puts a glyph between its parts */
const Mark = () => <img className="sl-about-mark" src={asset('schema-labs-logo.png')} alt="" />

/** About Schema Labs: the manifesto, then the introduction. Laid out after machina.how/manifesto. */
export default function AboutPage() {
  return (
    <div className="sl-about">
      <div className="sl-about-frame">
        <article className="sl-about-text">
          <a className="sl-about-back" href="#" aria-label="Back to the front page">←</a>

          <h1>Software should not take two years</h1>
          <p>
            Today, a bank can open an account in five minutes. The software behind that account took two years. A credit union
            asks for a payments system and gets a statement of work, a steering committee, and a launch date that keeps moving.
            By the time the system ships, the rules it was built for have changed.
          </p>
          <p>
            The code is rarely what makes enterprise software late. The process around the code is slow. Requirements pass
            through five people before an engineer reads them, and each one changes them a little. Every decision waits for a
            meeting.
          </p>
          <Mark />
          <p>
            AI has changed what a small team can build. It can write a parser for a Nacha payment file in an afternoon and the
            screen for it by evening. But AI cannot decide what a bank needs, and it cannot be held accountable when a payment
            lands in the wrong account. Someone still has to own that judgment.
          </p>
          <p>
            Schema Labs is built around that line. We build your first enterprise application in two weeks. We start from the
            data model, because every screen, rule, and report comes from the tables underneath it. AI does the slow, repetitive
            work. People decide what to build, what the rules mean, and whether the result is right.
          </p>
          <p>
            Then we hand it over. The code lives in your GitHub, not ours. You can read it, run it, and change it without
            asking us.
          </p>
          <p>Your first application is free. We would rather show you than tell you.</p>

          <Mark />

          <h2>About Schema Labs</h2>
          <p>
            Schema Labs is a small software company. We build enterprise applications in two weeks. Your first one is free, and
            when it is done, we hand it over on GitHub.
          </p>
          <p>
            It starts with a short form on our <a href="#">front page</a>. You tell us your name, your company, what the
            application needs to do, and how to reach you. We call you within 24 hours. If the project fits in two weeks, we
            start.
          </p>
          <p>
            We begin with the data. Before we draw any screen, we design the tables, because the screens, the rules, and the
            reports all come from them. Then we build one use case at a time and show you each one as it works. You see real
            screens in the first few days, not a slide deck at the end of the month.
          </p>
          <p>
            Our first product is the <a href={ACH_DEMO}>ACH Payments Demo</a>, built for a made-up Demo Community Bank. It sends
            and receives Same Day ACH payments. It screens every outgoing payment against the OFAC sanctions list. It splits
            each Federal Reserve file into batches and posts every entry to a member account, under Nacha's rules. The demo runs
            in your browser on made-up data. Click through it yourself.
          </p>
          <p>
            We use AI to write code faster. The demo was designed with Gemini and built with Claude Code. Still, people decide
            what gets built and check that it works, and no real customer data ever goes into a model.
          </p>
          <p>Two weeks, and the code is yours. <a href="#">Tell us what to build.</a></p>
        </article>

        <aside className="sl-about-side" style={{ backgroundImage: `url(${asset('schema-labs-render.webp')})` }}>
          <div className="sl-about-facts">
            <div className="sl-about-name"><img src={asset('schema-labs-logo.png')} alt="" />Schema Labs</div>
            <div><span>Builds in</span>2 weeks</div>
            <div><span>First app</span>Free</div>
            <div><span>Code on</span>Your GitHub</div>
            <a href={ACH_DEMO}><span>First product</span>ACH Payments Demo ↗</a>
          </div>
        </aside>
      </div>
    </div>
  )
}
