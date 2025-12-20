import { Terminal } from "lucide-react";
import { useState } from "react";
import "./App.css";

function App() {
	const [originalUrl, setOriginalUrl] = useState("");
	const [shortUrl, setShortUrl] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		setError("");
		setShortUrl("");

		let urlToBeShortned = originalUrl.trim();

		if (!/^https?:\/\//i.test(urlToBeShortned)) {
			urlToBeShortned = `https://${urlToBeShortned}`;
		}

		try {
			const response = await fetch("http://localhost:4000/api/urls", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ url: urlToBeShortned }),
			});

			if (!response.ok)
				throw new Error("Connection refused or invalid payload.");

			const data = await response.json();
			setShortUrl(data.shortUrl);
		} catch (err) {
			setError("ERR_CONNECTION_TIMED_OUT");
			console.error(err);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="terminal-window">
			<div className="terminal-header">
				<div className="window-controls">
					<div className="dot red"></div>
					<div className="dot yellow"></div>
					<div className="dot green"></div>
				</div>
				<div className="header-title">
					<Terminal size={14} />
					<span>user@web: ~/apps/url-shortener</span>
				</div>
				<div>bash</div>
			</div>

			<div className="terminal-body">
				<div className="intro-text">
					URL-Shortner v1.0.0 &mdash; Minimal URL Shortener Service <br />
					Type your URL below and press ENTER to generate a key.
				</div>

				<form onSubmit={handleSubmit} className="terminal-form">
					<div className="command-line">
						<span className="prompt">➜ ~</span>
						<span className="prompt prompt-cmd">shorten</span>
						<input
							className="terminal-input"
							type="text"
							spellCheck="false"
							autoComplete="off"
							placeholder="www.google.com"
							value={originalUrl}
							onChange={(e) => setOriginalUrl(e.target.value)}
							disabled={loading}
						/>
					</div>
					<button type="submit" className="hidden-submit" />
				</form>

				{(loading || shortUrl || error) && (
					<div className="output-area">
						{loading && (
							<div className="log-entry">
								<span className="timestamp">[WAIT]</span>
								<span className="loading-cursor">Processing request...</span>
							</div>
						)}

						{error && (
							<div className="log-entry">
								<span className="timestamp error">[FAIL]</span>
								<span className="error-msg">Error: {error}</span>
							</div>
						)}

						{shortUrl && (
							<div className="log-entry">
								<span className="timestamp success">[OKAY]</span>
								<div className="result-group">
									<span className="success-msg">New route established:</span>
									<a
										className="result-link"
										href={shortUrl}
										target="_blank"
										rel="noopener noreferrer"
									>
										{shortUrl}
									</a>
								</div>
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	);
}

export default App;
