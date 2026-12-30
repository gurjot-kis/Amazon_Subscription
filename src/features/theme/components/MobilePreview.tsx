import { useState, type CSSProperties } from "react";

interface Props {
  vars: Record<string, string>;
  logo: string;
  banner: string;
  statusBar: string;
}

export default function MobilePreview({
  vars,
  logo,
  banner,
  statusBar,
}: Props) {
  const [screen, setScreen] = useState<"shop" | "login">("shop");

  return (
    <div className="themeform-preview-wrap">
      <div className="themeform-switch" role="tablist">
        {(["shop", "login"] as const).map((s) => (
          <button
            type="button"
            role="tab"
            aria-selected={screen === s}
            key={s}
            className={screen === s ? "is-active" : ""}
            onClick={() => setScreen(s)}
          >
            {s === "shop" ? "Product" : "Login"}
          </button>
        ))}
      </div>

      <div className="themeform-phone" style={vars as CSSProperties}>
        <div className={`themeform-status themeform-status--${statusBar}`}>
          <span className="themeform-time">9:41</span>
          <span className="themeform-island" aria-hidden="true" />
          <span className="themeform-signal" aria-hidden="true">
            5G · ▮▮▮
          </span>
        </div>

        <header>
          {logo ? <img src={logo} alt="" /> : <strong>Your Store</strong>}
        </header>

        {screen === "shop" ? (
          <main>
            <div className="pv-card">
              <div className="pv-image">
                <span className="pv-badge">20% OFF</span>
              </div>
              <h4>Wireless Headphones</h4>
              <p>Clear sound with long battery life.</p>
              <div className="pv-meta">
                <span className="pv-star">★★★★★</span>
                <span className="pv-muted">(120)</span>
              </div>
              <div className="pv-price">₹1,999</div>
              <div className="pv-row">
                <button type="button" className="pv-btn pv-cart">
                  Add to cart
                </button>
                <button type="button" className="pv-btn pv-buy">
                  Buy now
                </button>
              </div>
            </div>
            <span className="pv-link">View all offers →</span>
            <div className="pv-alerts">
              <span className="pv-success">In stock</span>
              <span className="pv-warning">Only 2 left</span>
              <span className="pv-error">Failed</span>
              <span className="pv-info">Info</span>
              <span className="pv-out">Out of stock</span>
            </div>
          </main>
        ) : (
          <main>
            {banner && <img className="pv-banner" src={banner} alt="" />}
            <h4>Welcome back</h4>
            <p className="pv-muted">Sign in to continue shopping.</p>
            <div className="pv-input">Email address</div>
            <div className="pv-input pv-input--focus">Password</div>
            <button type="button" className="pv-btn pv-primary">
              Login
            </button>
            <div className="pv-row">
              <button type="button" className="pv-btn pv-secondary">
                Cancel
              </button>
              <button type="button" className="pv-btn pv-disabled">
                Disabled
              </button>
            </div>
          </main>
        )}

        <nav>
          <span className="is-active">
            <i>●</i>
            Home
          </span>
          <span>
            <i>●</i>
            Cart
          </span>
          <span>
            <i>●</i>
            Profile
          </span>
        </nav>
      </div>
    </div>
  );
}
