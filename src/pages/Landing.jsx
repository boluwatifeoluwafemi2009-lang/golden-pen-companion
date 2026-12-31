import InstallButton from '../components/InstallButton.jsx'
import { groups } from '../data/tools.js'

export default function Landing() {
  return (
    <>
      <header className="bar wrap">
        <strong>Golden Pen</strong>
        <nav><a href="#login">Log in</a><a className="btn" href="#register">Create account</a><InstallButton /></nav>
      </header>
      <main>
        <section className="hero wrap">
          <div>
            <span className="tag">For Nigerian students</span>
            <h1>Your academic journey, made <em>smarter.</em></h1>
            <p>Understand your lectures, prepare for exams and keep track of your results in one place.</p>
            <a className="btn" href="#register">Get started</a>
            <p className="note">AI Tutor is open. Other study tools are coming.</p>
          </div>
          <div className="panel">
            <b>AI Learning Room</b>
            <p className="ask">Explain gravity in simple words</p>
            <p className="answer">Gravity is the pull between things that have mass. The Earth’s pull is why a ball you throw comes back down.</p>
            <small>Example answer</small>
          </div>
        </section>
        <div className="wrap">
          {groups.map(g => (
            <section className="group" key={g.name}>
              <h2>{g.name}</h2>
              <dl>{g.tools.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
            </section>
          ))}
        </div>
      </main>
      <footer className="wrap">Golden Pen Learning Companion, by Golden Pen Group</footer>
    </>
  )
}
