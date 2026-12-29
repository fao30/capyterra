import Rack from "@/components/Rack";

export default function Home() {
  return (
    <main>
      <header className="topbar">
        <a href="#" className="brand">
          <img src="/logo.png" alt="" width={44} height={44} />
          <span>CAPYTERRA</span>
        </a>
        <nav>
          <a href="#shop">Shop</a>
          <a href="#story">Story</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <div className="intro">
        <p className="eyebrow">The First Collection</p>
        <h1>open heart, open road</h1>
      </div>

      <Rack />

      <section className="story" id="story">
        <img src="/logo.png" alt="Capyterra capybara" width={120} height={120} />
        <h2>Our story</h2>
        <p>
          In the wild, the capybara is known for a rare kind of grace. It sits calmly by the water
          while birds rest on its back and creatures of every kind gather near it in quiet trust.
          It does not ask where others come from. It simply makes room.
        </p>
        <p>
          Terra means earth, and Capyterra carries the capybara&apos;s spirit to every corner of it.
          Each piece holds a city: its landmarks, its language, and the stories its people have told
          for generations.
        </p>
        <p className="sign">Thank you for travelling with us.</p>
      </section>

      <footer id="contact">
        <span>CAPYTERRA</span>
        <span>open heart, open road</span>
        <a href="https://instagram.com/capyterra" target="_blank" rel="noreferrer">Instagram</a>
      </footer>
    </main>
  );
}
