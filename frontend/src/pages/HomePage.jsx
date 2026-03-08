/* FILE ORIGINALLY UPLOADED: https://github.com/idg2100-2025/oblig3-Jakubo0451/blob/main/frontend/src/pages/HomePage.jsx
MADE BY JAKUB OLSZEWSKI

Modified by Sander Vinkler Bach
*/


function HomePage() {
  return (
    <main>
      <section className="home-section">
        <img src="/quizapplogoWhite.png" alt="AI Literacy Logo" className="home-logo logo-white" />
        <img src="/quizapplogoBlack.png" alt="AI Literacy Logo" className="home-logo logo-black" />
        <h1>Welcome to the AI Literacy and Awareness Quiz Platform!</h1>
        <p>
          This platform is designed to help you test and improve your understanding of artificial intelligence.
          Take our engaging quizzes to learn more about AI concepts and their impact on the world.
        </p>
      </section>

      <section className="home-section">
        <h2>About Us</h2>
        <p>
          This project is part of an educational initiative to promote AI literacy and awareness among the general public.
          The quizzes and materials are developed with the goal of making AI concepts accessible and understandable to everyone.
        </p>
      </section>

      <section className="home-section">
        <h2>Contact Us</h2>
        <p>
          If you have any questions or feedback, please feel free to reach out to us at:
          <a href="mailto:contact@ailiteracyquiz.com">contact@ailiteracyquiz.com</a>
        </p>
      </section>
    </main>
  );
}

export default HomePage;