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
            Today, a bank can open an account in about five minutes, yet the software behind that account probably took two
            years to build. A credit union asks for a payments system and gets back a statement of work and a launch date that
            keeps slipping. By the time the system finally goes live, half the rules it was written for have changed.
          </p>
          <p>
            Why does it take so long? Usually it isn't the code. Requirements pass through five people before an engineer ever
            reads them, and every decision waits on a meeting.
          </p>
          <Mark />
          <p>
            AI has changed what a small team can do. It can write a parser for a Nacha payment file in an afternoon and the
            screen that goes with it by evening. What it can't do is decide what a bank actually needs, and when a payment lands
            in the wrong account, nobody can hold a model accountable. Someone still has to own that judgment.
          </p>
          <p>
            Schema Labs is built around that line. AI does the slow, repetitive work, and people make the decisions. We start
            from the data model, since every screen and rule comes out of the tables underneath, and within two weeks of getting
            your requirements we put a working demo on GitHub. You can click through it yourself, and it costs you nothing.
          </p>
          <p>
            If the demo does what you need, we build the full application in weeks or months, at a low cost, and the code stays
            in your GitHub.
          </p>
          <p>Simply put, we would rather show you than tell you.</p>

          <Mark />

          <h2>About Schema Labs</h2>
          <p>
            Schema Labs is a small software company. We build enterprise applications quickly, and we build them differently.
            AI writes most of the code. People make every decision about what that code should do.
          </p>
          <p>
            It starts with a short form on our <a href="#">front page</a>. You tell us your name, your company, what the
            application needs to do, and how to reach you. We call you within 24 hours to go over your requirements.
          </p>
          <p>
            Within two weeks of getting your requirements, we stand up a demo on GitHub. The demo has real screens running on
            real tables, and you can click through it yourself. The demo is free.
          </p>
          <p>
            If the demo does what you need, we build the full application for your company. That takes weeks or months, not
            years, and we keep the cost low.
          </p>
          <p>
            We begin every project with the data. Before we draw any screen, we design the tables, because the screens, the
            rules, and the reports all come from them.
          </p>
          <p>
            Our first product is the <a href={ACH_DEMO}>ACH Payments Demo</a>, built for a made-up Demo Community Bank. It sends
            and receives Same Day ACH payments, screens every outgoing payment against the OFAC sanctions list, and posts every
            entry to a member account under Nacha's rules. It runs in your browser on made-up data. We designed it with Gemini
            and built it with Claude Code. No real customer data went into either model, and none of yours ever will.
          </p>
          <p>Two weeks to a working demo. <a href="#">Tell us what to build.</a></p>
        </article>

        <aside className="sl-about-side" style={{ backgroundImage: `url(${asset('schema-labs-render.webp')})` }}>
          <div className="sl-about-facts">
            <div className="sl-about-name"><img src={asset('schema-labs-logo.png')} alt="" />Schema Labs</div>
            <div><span>Demo in</span>2 weeks</div>
            <div><span>The demo</span>Free</div>
            <div><span>Code on</span>Your GitHub</div>
            <a href={ACH_DEMO}><span>First product</span>ACH Payments Demo ↗</a>
          </div>
        </aside>
      </div>
    </div>
  )
}
