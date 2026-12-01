import "../styles/LandingPage.css";

const LandingPage = () => {
  return (
    <div className="pos-landing-wrapper">
      <div className="pos-backdrop-aura" aria-hidden="true" />

      <div style={{ textAlign: "center", zIndex: 10, position: "relative" }}>
        <h1 className="pos-welcome-title">
          Welcome to <span className="pos-welcome-highlight">Subscription</span>
        </h1>
      </div>
    </div>
  );
};

export default LandingPage;
