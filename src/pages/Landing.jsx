import { groups } from '../data/tools.js'

export default function Landing() {
  return (
    <>
      <header className="bar wrap">
        <strong>Golden Pen</strong>
        <nav><a href="#login">Log in</a><a href="#register">Create account</a></nav>
      </header>
      <main>
        <section className="hero">
          <div className="wrap">
            <h1>Your academic journey, made smarter.</h1>
            <p>A study companion for Nigerian students: understand lectures, prepare for exams and keep track of your results.</p>
            <a className="btn" href="#register">Create account</a>
            <p className="note">Study tools are still in development.</p>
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
