import Image from "next/image";

export default function SiteFooter({ userCount = null, showUserCount = false }) {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div id="flag-container">
        <div id="text">
          <p>&copy;{year} | Instituto Privado Salvador Moncada | Honduras</p>
        </div>
        <div id="flag">
          <Image
            src="/images/honduras_flag.webp"
            alt="Honduras Flag"
            width={120}
            height={60}
          />
        </div>
      </div>
      <div id="social_media">
        <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" title="Visit our Facebook page">
          <Image src="/images/facebook_icon.svg" alt="Facebook" width={32} height={32} />
        </a>
        <a href="https://youtu.be/eYJzbcT9A8A" target="_blank" rel="noopener noreferrer" title="Visit our YouTube channel">
          <Image src="/images/youtube_icon.svg" alt="YouTube" width={32} height={32} />
        </a>
        <a href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer" title="Visit our LinkedIn page">
          <Image src="/images/Linkedin_icon.svg" alt="LinkedIn" width={32} height={32} />
        </a>
      </div>
      <div id="update">
        <p>Academic records platform for school staff</p>
        {showUserCount ? (
          <p className="review_count">
            Number of registered users:{" "}
            <span>{userCount ?? "Unavailable"}</span>
          </p>
        ) : null}
      </div>
    </footer>
  );
}
