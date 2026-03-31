require("dotenv").config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// 🔎 Search proxy route
app.get("/search", async (req, res) => {
    const query = req.query.q;

    if (!query) {
        return res.status(400).json({ error: "Missing query" });
    }

    try {
        const response = await axios.get(
            `https://api.github.com/search/repositories`,
            {
                params: { q: query },
                headers: {
                    Authorization: process.env.GITHUB_TOKEN
                        ? `Bearer ${process.env.GITHUB_TOKEN}`
                        : undefined,
                },
            }
        );

        // ✂️ Filter response (optional)
        const results = response.data.items.map(repo => ({
            name: repo.name,
            url: repo.html_url,
            stars: repo.stargazers_count,
        }));

        res.json(results);

    } catch (err) {
        res.status(500).json({ error: "Proxy error", details: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Proxy running on http://localhost:${PORT}`);
});
