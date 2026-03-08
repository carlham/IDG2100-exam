import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <main className="not-found-page">
      <h1>404 - Page Not Found</h1>
      <p>The page you are looking for doesn't exist or has been moved.</p>
      <Link to="/" className="home-link">Back to Home</Link>
    </main>
  );
}

export default NotFound;