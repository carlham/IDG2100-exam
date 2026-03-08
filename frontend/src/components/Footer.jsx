/* COMPONENT ORIGINALLY UPLOADED: https://github.com/idg2100-2025/oblig3-Jakubo0451/blob/main/frontend/src/components/Footer.jsx 
MADE BY JAKUB OLSZEWSKI
*/

function Footer() {
  return (
    <footer className="app-footer">
      <div className="footer-info">
          <h3>AI Literacy and Awareness Quiz</h3>
        <p>
          This project aims to enhance public understanding of artificial intelligence.
        </p>
      </div>
      <div className="footer-copyright">
        <p>&copy; {new Date().getFullYear()} Jakub Olszewski, Carl Kristian Hammerich, Sander Vinkler Bach. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;